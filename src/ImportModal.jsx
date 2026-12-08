// ═══════════════════════════════════════════════════════════════
//  IMPORT MODAL v3 — Sistema de Importación Inteligente
//  Phase 4: AI Enhancement con Claude API (Anthropic)
//  3 pasos: Input → Preview (+ AI) → Confirmación
// ═══════════════════════════════════════════════════════════════
import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, ArrowLeft, CheckCircle2, AlertTriangle, Search, Sparkles, X, FileText, ClipboardPaste, File, Table, Zap, ArrowRightLeft, Brain, Loader2, Key, ChevronDown, ChevronUp, Info, Wand2, RefreshCw } from 'lucide-react';
import { extractFromText, detectModule, validateExtractedValue, preprocessInput, parseTabularText, parseExcelBuffer, FIELD_SYNONYMS } from './extractor.js';
import { enhanceExtraction, generateDataSummary, getApiKey, setApiKey, hasApiKey, validateApiKey } from './aiService.js';

const CONFIDENCE_CONFIG = {
  high: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: '🟢', label: 'Encontrado' },
  medium: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: '🟡', label: 'Inferido — verificar' },
  null: { color: 'text-zinc-500', bg: 'bg-zinc-800/50', border: 'border-zinc-700', icon: '⬜', label: 'No encontrado' },
};

// ═══ Quick Load: Plantillas pre-llenadas por tipo de módulo ═══
const QUICK_LOAD_TEMPLATES = {
  'KPI: Resumen Ejecutivo': {
    label: 'Resumen Financiero',
    icon: '📊',
    template: `Ingresos:
Margen EBITDA:
Flujo de Caja:
DSO: `,
  },
  'KPI: Talentos': {
    label: 'Reporte de Personal',
    icon: '👥',
    template: `Colaboradores activos:
Desempeño promedio:
Riesgo de fuga:
Brechas de skills: `,
  },
  'KPI: P&L': {
    label: 'Estado de Resultados',
    icon: '📈',
    template: `Ingresos operativos:
Costo de ventas:
Margen bruto:
Gastos operativos:
EBITDA:
Utilidad neta: `,
  },
  'KPI: Campañas': {
    label: 'Métricas Marketing',
    icon: '📣',
    template: `Inversión total:
Leads generados:
CPA promedio:
ROAS: `,
  },
  'KPI: Servidores': {
    label: 'Reporte Infra',
    icon: '🖥️',
    template: `Servidores activos:
Costo mensual:
CPU promedio:
Alertas: `,
  },
};

export default function ImportModal({ moduleName, activeSector, sectors, moduleFieldConfigs, onSave, onClose }) {
  const [step, setStep] = useState('input'); // 'input' | 'preview' | 'done'
  const [rawText, setRawText] = useState('');
  const [extracted, setExtracted] = useState([]);
  const [editedValues, setEditedValues] = useState({});
  const [selectedModule, setSelectedModule] = useState(moduleName || '');
  const [detectedModules, setDetectedModules] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [fileInfo, setFileInfo] = useState(null); // { name, size, type }
  const [formatDetected, setFormatDetected] = useState(null); // 'csv' | 'json' | 'text' | 'excel' | null
  const [excelData, setExcelData] = useState(null); // { sheets, activeSheet, headers, rows, preview }
  const [columnMapping, setColumnMapping] = useState({}); // { headerName: fieldKey }
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [sectorMismatchWarning, setSectorMismatchWarning] = useState(null); // disclaimer cuando datos no coinciden

  // ═══ AI Enhancement State (Phase 4) ═══
  const [aiStatus, setAiStatus] = useState('idle'); // 'idle' | 'loading' | 'done' | 'error'
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiQuality, setAiQuality] = useState(null);
  const [aiEnhancedKeys, setAiEnhancedKeys] = useState(new Set()); // keys mejoradas por IA
  const [showAiSuggestions, setShowAiSuggestions] = useState(true);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [apiKeyValid, setApiKeyValid] = useState(null); // null | true | false
  const [aiSummary, setAiSummary] = useState(null); // resumen generado por IA en paso done

  const textareaRef = useRef(null);
  const dropZoneRef = useRef(null);

  // ═══ Segmentación de módulos por sector ═══
  // Construir mapa de qué módulos pertenecen a cada sector
  const sectorModuleMap = (() => {
    if (!sectors) return {};
    const map = {};
    for (const [sectorId, sector] of Object.entries(sectors)) {
      if (sector.modules) {
        map[sectorId] = sector.modules.map(m => m.name);
      }
    }
    return map;
  })();

  // Verificar si un nombre de moduleFieldConfig pertenece a un sector
  // Usa matching exacto (nombre directo) + matching de KPIs ("KPI: X" → "X")
  const moduleMatchesSector = (configName, sectorModuleNames) => {
    // Match exacto: "Resumen Ejecutivo" ∈ sector.modules
    if (sectorModuleNames.includes(configName)) return true;

    // Match KPI: "KPI: Resumen Ejecutivo" → buscar "Resumen Ejecutivo" en sector
    if (configName.startsWith('KPI: ')) {
      const kpiBase = configName.replace('KPI: ', '');
      // Buscar match exacto o contenido parcial (ej: "KPI: P&L" → "Estado de Resultados (P&L)")
      return sectorModuleNames.some(sm =>
        sm === kpiBase ||
        sm.toLowerCase().includes(kpiBase.toLowerCase()) ||
        kpiBase.toLowerCase().includes(sm.toLowerCase())
      );
    }

    return false;
  };

  // Obtener los módulos relevantes al sector activo
  const getFilteredModuleConfigs = () => {
    // Vista General (inicio) → mostrar todos
    if (!activeSector || activeSector === 'inicio') {
      return moduleFieldConfigs;
    }

    // Sector específico → filtrar solo módulos de ese sector
    const sectorModuleNames = sectorModuleMap[activeSector] || [];
    if (sectorModuleNames.length === 0) return moduleFieldConfigs;

    const filtered = {};
    for (const [name, config] of Object.entries(moduleFieldConfigs)) {
      if (moduleMatchesSector(name, sectorModuleNames)) {
        filtered[name] = config;
      }
    }

    return Object.keys(filtered).length > 0 ? filtered : moduleFieldConfigs;
  };

  // Identificar a qué sector pertenece un módulo dado
  const getSectorForModule = (modName) => {
    if (!sectors) return null;
    for (const [sectorId, sector] of Object.entries(sectors)) {
      const names = sectorModuleMap[sectorId] || [];
      if (moduleMatchesSector(modName, names)) {
        return { id: sectorId, name: sector.name };
      }
    }
    return null;
  };

  // Verificar si el módulo seleccionado pertenece al sector activo
  const checkSectorMismatch = (modName) => {
    if (!activeSector || activeSector === 'inicio' || !modName || !sectors) {
      setSectorMismatchWarning(null);
      return;
    }

    const moduleSector = getSectorForModule(modName);
    const currentSector = sectors[activeSector];

    if (moduleSector && moduleSector.id !== activeSector) {
      setSectorMismatchWarning({
        moduleName: modName,
        moduleSector: moduleSector.name,
        currentSector: currentSector?.name || activeSector,
      });
    } else {
      setSectorMismatchWarning(null);
    }
  };

  const filteredModuleConfigs = getFilteredModuleConfigs();

  // ═══ Animación de entrada ═══
  useEffect(() => {
    // Trigger entrada con un frame de delay para que la transición se vea
    requestAnimationFrame(() => setIsVisible(true));
  }, []);

  // ═══ Cierre animado ═══
  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 400); // duración de la animación de salida
  }, [onClose]);

  // Obtener campos del módulo seleccionado
  const getFields = (modName) => {
    const config = moduleFieldConfigs[modName];
    return config ? config.fields : [];
  };

  // ═══ Manejo de archivos (drag & drop + file input) ═══
  const processFile = useCallback((file) => {
    if (!file) return;

    const allowedExtensions = ['.csv', '.tsv', '.txt', '.json', '.xlsx', '.xls'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      setFileInfo({ name: file.name, size: file.size, error: 'Formato no soportado. Usa CSV, TXT, JSON o Excel (.xlsx).' });
      return;
    }

    setFileInfo({ name: file.name, size: file.size, type: ext });

    // ═══ Excel files ═══
    if (ext === '.xlsx' || ext === '.xls') {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const parsed = await parseExcelBuffer(e.target.result);
          setExcelData(parsed);
          setRawText(parsed.preview);
          setFormatDetected('excel');

          // Auto-mapear columnas a campos por similitud de nombres
          if (parsed.headers.length > 0) {
            autoMapColumns(parsed.headers);
          }
        } catch (err) {
          setFileInfo(prev => ({ ...prev, error: 'Error al leer el archivo Excel.' }));
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    // ═══ Text-based files ═══
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      setRawText(content);
      setExcelData(null);

      if (ext === '.csv' || ext === '.tsv') setFormatDetected('csv');
      else if (ext === '.json') setFormatDetected('json');
      else setFormatDetected('text');
    };
    reader.readAsText(file);
  }, []);

  // ═══ Auto-mapear columnas de Excel a campos del módulo ═══
  const autoMapColumns = (headers) => {
    // Buscar el módulo más probable primero
    const headerText = headers.join(' ');
    let targetMod = selectedModule;
    if (!targetMod) {
      const detected = detectModule(headerText, moduleFieldConfigs);
      if (detected.length > 0) {
        targetMod = detected[0].moduleName;
        setSelectedModule(targetMod);
        setDetectedModules(detected);
      }
    }
    if (!targetMod) return;

    const fields = getFields(targetMod);
    const mapping = {};

    for (const header of headers) {
      const normHeader = header.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let bestField = null;
      let bestScore = 0;

      for (const field of fields) {
        const synonyms = FIELD_SYNONYMS[field.key] || [field.label.toLowerCase()];
        for (const syn of synonyms) {
          const normSyn = syn.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
          if (normHeader.includes(normSyn) || normSyn.includes(normHeader)) {
            const score = normSyn.length;
            if (score > bestScore) {
              bestScore = score;
              bestField = field.key;
            }
          }
        }
      }
      if (bestField) mapping[header] = bestField;
    }

    setColumnMapping(mapping);
  };

  // ═══ Drag & Drop handlers ═══
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    // Solo dejar de mostrar si realmente salimos del drop zone
    if (dropZoneRef.current && !dropZoneRef.current.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  // ═══ Quick Load ═══
  const handleQuickLoad = (templateKey) => {
    const tpl = QUICK_LOAD_TEMPLATES[templateKey];
    if (tpl) {
      setRawText(tpl.template);
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  };

  // Determinar qué quick loads mostrar según el módulo seleccionado
  const getAvailableQuickLoads = () => {
    if (moduleName) {
      // Si hay módulo preseleccionado, buscar KPI configs relacionados
      const kpiKey = Object.keys(QUICK_LOAD_TEMPLATES).find(k => {
        const config = moduleFieldConfigs[k];
        return config && k.toLowerCase().includes(moduleName.toLowerCase().split(' ')[0]);
      });
      if (kpiKey) return [{ key: kpiKey, ...QUICK_LOAD_TEMPLATES[kpiKey] }];
    }
    // Mostrar todos los disponibles
    return Object.entries(QUICK_LOAD_TEMPLATES).map(([key, val]) => ({ key, ...val }));
  };

  // ═══ PASO 1 → PASO 2: Analizar texto ═══
  const handleAnalyze = () => {
    if (!rawText.trim()) return;

    // Pre-procesar el texto (detectar CSV, JSON, key=value)
    const processed = preprocessInput(rawText);

    let targetModule = selectedModule;

    // Si no hay módulo preseleccionado, detectar automáticamente
    if (!targetModule) {
      const detected = detectModule(processed, moduleFieldConfigs);
      setDetectedModules(detected);
      if (detected.length > 0) {
        targetModule = detected[0].moduleName;
        setSelectedModule(targetModule);
      }
    }

    if (!targetModule) return;

    const fields = getFields(targetModule);
    const results = extractFromText(processed, fields);

    // Validar cada resultado
    const validated = results.map(r => {
      const field = fields.find(f => f.key === r.key);
      const validation = field ? validateExtractedValue(r.value, field) : { valid: true, warning: null };
      return { ...r, ...validation };
    });

    setExtracted(validated);
    const initial = {};
    validated.forEach(r => {
      if (r.value !== null) initial[r.key] = r.value;
    });
    setEditedValues(initial);
    checkSectorMismatch(targetModule);
    setStep('preview');
  };

  // ═══ Cambiar módulo en preview → re-extraer ═══
  const handleModuleChange = (newModule) => {
    setSelectedModule(newModule);
    checkSectorMismatch(newModule);
    const processed = preprocessInput(rawText);
    const fields = getFields(newModule);
    const results = extractFromText(processed, fields);
    const validated = results.map(r => {
      const field = fields.find(f => f.key === r.key);
      const validation = field ? validateExtractedValue(r.value, field) : { valid: true, warning: null };
      return { ...r, ...validation };
    });
    setExtracted(validated);
    const initial = {};
    validated.forEach(r => {
      if (r.value !== null) initial[r.key] = r.value;
    });
    setEditedValues(initial);
  };

  // ═══ AI ENHANCEMENT (Phase 4) ═══
  const handleAiEnhance = useCallback(async () => {
    if (!hasApiKey()) {
      setShowApiKeyInput(true);
      return;
    }

    setAiStatus('loading');
    setAiSuggestions([]);
    setAiEnhancedKeys(new Set());
    setAiQuality(null);

    try {
      const fields = getFields(selectedModule);
      const result = await enhanceExtraction(rawText, extracted, selectedModule, fields);

      // Aplicar mejoras al formulario
      const newEnhancedKeys = new Set();
      if (result.enhanced && result.enhanced.length > 0) {
        const newEdited = { ...editedValues };
        for (const enhancement of result.enhanced) {
          if (enhancement.key && enhancement.value !== null && enhancement.value !== undefined) {
            // Solo aplicar si mejora: campo vacío o confianza más alta
            const currentVal = newEdited[enhancement.key];
            const currentExtracted = extracted.find(e => e.key === enhancement.key);
            const wasEmpty = !currentVal || currentVal === '';
            const wasLowConfidence = currentExtracted?.confidence === 'medium' || currentExtracted?.confidence === null;

            if (wasEmpty || wasLowConfidence) {
              newEdited[enhancement.key] = String(enhancement.value);
              newEnhancedKeys.add(enhancement.key);

              // Actualizar confidence en extracted
              setExtracted(prev => prev.map(item =>
                item.key === enhancement.key
                  ? {
                    ...item,
                    value: String(enhancement.value),
                    confidence: enhancement.confidence || 'medium',
                    source: item.source || `IA: ${enhancement.reason || 'inferido'}`,
                    aiReason: enhancement.reason,
                  }
                  : item
              ));
            }
          }
        }
        setEditedValues(newEdited);
      }

      setAiEnhancedKeys(newEnhancedKeys);
      setAiSuggestions(result.suggestions || []);
      setAiQuality(result.overallQuality);
      setAiStatus('done');
    } catch (err) {
      console.error('[AI Enhancement] Error:', err);
      if (err.message === 'NO_API_KEY' || err.message === 'INVALID_API_KEY') {
        setShowApiKeyInput(true);
        setApiKeyValid(false);
      }
      setAiStatus('error');
    }
  }, [rawText, extracted, selectedModule, editedValues]);

  // ═══ Guardar API Key ═══
  const handleSaveApiKey = useCallback(async () => {
    if (!apiKeyInput.trim()) return;

    setApiKey(apiKeyInput.trim());
    setApiKeyValid(null);

    // Validar la key
    const isValid = await validateApiKey();
    setApiKeyValid(isValid);

    if (isValid) {
      setShowApiKeyInput(false);
      setApiKeyInput('');
      // Auto-ejecutar el enhance
      setTimeout(() => handleAiEnhance(), 300);
    } else {
      setApiKey(null); // Limpiar key inválida
    }
  }, [apiKeyInput, handleAiEnhance]);

  // ═══ PASO 2 → PASO 3: Confirmar y guardar ═══
  const handleConfirm = () => {
    const dataToSave = {};
    let saved = 0;
    let skipped = 0;

    extracted.forEach(r => {
      const editedVal = editedValues[r.key];
      if (editedVal !== undefined && editedVal !== null && editedVal !== '') {
        dataToSave[r.key] = editedVal;
        saved++;
      } else {
        skipped++;
      }
    });

    setSavedCount(saved);
    setSkippedCount(skipped);

    if (saved > 0) {
      onSave(selectedModule, dataToSave);

      // Generar resumen AI en background (no bloquea)
      if (hasApiKey()) {
        generateDataSummary(dataToSave, selectedModule).then(summary => {
          if (summary) setAiSummary(summary);
        }).catch(() => {});
      }
    }

    setStep('done');
  };

  // ═══ Actualizar un campo editado ═══
  const updateField = (key, value) => {
    setEditedValues(prev => ({ ...prev, [key]: value }));
  };

  // Contar campos con valor
  const filledCount = extracted.filter(r => editedValues[r.key] !== undefined && editedValues[r.key] !== null && editedValues[r.key] !== '').length;

  // Format file size
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Check tabular format in real-time
  const tabularInfo = rawText ? parseTabularText(rawText) : null;

  // ═══════ RENDER ═══════
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-400 ${isClosing ? 'bg-black/0 backdrop-blur-0' : isVisible ? 'bg-black/70 backdrop-blur-sm' : 'bg-black/0 backdrop-blur-0'}`}
      onClick={handleClose}
      style={{ transitionDuration: '400ms' }}
    >
      <div
        className={`bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(0,123,255,0.12)] transition-all ${isClosing ? 'opacity-0 scale-95 translate-y-8' : isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-8'}`}
        style={{ transitionDuration: '400ms', transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        onClick={e => e.stopPropagation()}
      >

        {/* ═══ HEADER ═══ */}
        <div className="p-5 pb-3 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${step === 'done' ? 'bg-green-500/10 text-green-400' : 'bg-[#007bff]/10 text-[#007bff]'}`}>
              {step === 'done' ? <CheckCircle2 size={20} /> : <Upload size={20} />}
            </div>
            <div>
              <h2 className="text-white font-semibold text-base">
                {step === 'input' && 'Importar Datos'}
                {step === 'preview' && 'Revisar Extracción'}
                {step === 'done' && 'Importación Completa'}
              </h2>
              {selectedModule && <p className="text-xs text-zinc-500 mt-0.5">{selectedModule}</p>}
            </div>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* ═══ BODY ═══ */}
        <div className="overflow-y-auto flex-1 p-5">

          {/* ━━━ PASO 1: INPUT ━━━ */}
          {step === 'input' && (
            <div className="space-y-4">
              {/* Instrucciones */}
              <div className="bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4">
                <p className="text-xs text-[#007bff] flex items-center space-x-1.5 mb-2 font-medium">
                  <Sparkles size={12} /><span>Importación Inteligente v2</span>
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Pega datos, arrastra un archivo (CSV, Excel, TXT), o usa una plantilla rápida.
                  El sistema detecta el formato, extrae valores y te los muestra antes de guardar.
                </p>
              </div>

              {/* Selector de módulo (si no viene preseleccionado) */}
              {!moduleName && (
                <div>
                  <label className="text-xs text-zinc-400 mb-1.5 flex items-center justify-between">
                    <span>Módulo destino <span className="text-zinc-600">(opcional — se detecta automáticamente)</span></span>
                    {activeSector && activeSector !== 'inicio' && sectors?.[activeSector] && (
                      <span className="text-[10px] text-[#007bff] bg-[#007bff]/10 px-2 py-0.5 rounded-full">
                        {sectors[activeSector].name}
                      </span>
                    )}
                  </label>
                  <select
                    value={selectedModule}
                    onChange={e => { setSelectedModule(e.target.value); checkSectorMismatch(e.target.value); }}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#007bff]/50"
                  >
                    <option value="">Auto-detectar</option>
                    {Object.entries(filteredModuleConfigs).map(([name, config]) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                    {/* Separador y opción para ver todos los módulos si estamos en sector específico */}
                    {activeSector && activeSector !== 'inicio' && Object.keys(filteredModuleConfigs).length < Object.keys(moduleFieldConfigs).length && (
                      <>
                        <option disabled>── Otros sectores ──</option>
                        {Object.entries(moduleFieldConfigs)
                          .filter(([name]) => !filteredModuleConfigs[name])
                          .map(([name, config]) => (
                            <option key={name} value={name}>{name}</option>
                          ))
                        }
                      </>
                    )}
                  </select>

                  {/* Disclaimer: módulo de otro sector */}
                  {sectorMismatchWarning && (
                    <div className="mt-2 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2 flex items-start space-x-2">
                      <AlertTriangle size={12} className="text-amber-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[11px] text-amber-400">
                          <span className="font-medium">{sectorMismatchWarning.moduleName}</span> pertenece al sector <span className="font-medium">{sectorMismatchWarning.moduleSector}</span>, no a <span className="font-medium">{sectorMismatchWarning.currentSector}</span>.
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Puedes continuar si es intencional — los datos se guardarán en el módulo seleccionado.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ═══ Drop Zone + Textarea ═══ */}
              <div
                ref={dropZoneRef}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`relative rounded-xl transition-all duration-200 ${isDragging ? 'ring-2 ring-[#007bff] ring-offset-2 ring-offset-zinc-900' : ''}`}
              >
                {/* Drag overlay */}
                {isDragging && (
                  <div className="absolute inset-0 z-10 bg-[#007bff]/10 border-2 border-dashed border-[#007bff] rounded-xl flex flex-col items-center justify-center backdrop-blur-sm">
                    <Upload size={32} className="text-[#007bff] mb-2" />
                    <p className="text-sm text-[#007bff] font-medium">Suelta el archivo aquí</p>
                    <p className="text-[10px] text-zinc-400 mt-1">CSV, TXT, Excel, JSON</p>
                  </div>
                )}

                <label className="text-xs text-zinc-400 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <ClipboardPaste size={11} />
                    <span>Pega tus datos o arrastra un archivo</span>
                  </span>
                  <label className="text-[10px] text-[#007bff] hover:text-white cursor-pointer transition-colors flex items-center space-x-1">
                    <File size={10} />
                    <span>Examinar archivo</span>
                    <input
                      type="file"
                      accept=".csv,.tsv,.txt,.json,.xlsx,.xls"
                      className="hidden"
                      onChange={e => { if (e.target.files[0]) processFile(e.target.files[0]); }}
                    />
                  </label>
                </label>
                {/* Textarea (oculto si hay Excel cargado) */}
                {!excelData && (
                  <textarea
                    ref={textareaRef}
                    value={rawText}
                    onChange={e => { setRawText(e.target.value); setFileInfo(null); setFormatDetected(null); }}
                    placeholder={"Pega datos en cualquier formato:\n• Texto: Ingresos $16.2M, EBITDA 31%\n• CSV: campo,valor (una fila por dato)\n• Arrastra un archivo Excel (.xlsx)\n• Reporte de correo o WhatsApp"}
                    className={`w-full bg-zinc-950 border rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/50 resize-none transition-colors ${isDragging ? 'border-[#007bff]' : 'border-zinc-700'}`}
                    rows={6}
                    autoFocus
                  />
                )}

                {/* ═══ Excel Preview ═══ */}
                {excelData && (
                  <div className="bg-zinc-950 border border-zinc-700 rounded-xl overflow-hidden">
                    {/* Excel header bar */}
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-500/5 border-b border-zinc-800">
                      <div className="flex items-center space-x-2">
                        <Table size={13} className="text-emerald-400" />
                        <span className="text-xs text-emerald-400 font-medium">Excel</span>
                        {excelData.sheets.length > 1 && (
                          <select
                            value={excelData.activeSheet}
                            onChange={e => {
                              const parsed = parseExcelBuffer(null, e.target.value);
                              // Re-parse would need the buffer, so we handle it differently
                              // For now, show the sheet names
                            }}
                            className="text-[10px] bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 text-zinc-300"
                          >
                            {excelData.sheets.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        )}
                      </div>
                      <button
                        onClick={() => { setExcelData(null); setRawText(''); setFileInfo(null); setFormatDetected(null); }}
                        className="text-[10px] text-zinc-500 hover:text-white transition-colors"
                      >
                        Quitar
                      </button>
                    </div>

                    {/* Table preview */}
                    <div className="overflow-x-auto max-h-40">
                      <table className="w-full text-[11px]">
                        <thead>
                          <tr className="border-b border-zinc-800">
                            {excelData.headers.map((h, i) => (
                              <th key={i} className="text-left px-2.5 py-1.5 text-zinc-400 font-medium whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {excelData.rows.slice(0, 5).map((row, ri) => (
                            <tr key={ri} className="border-b border-zinc-800/50">
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-2.5 py-1.5 text-zinc-300 whitespace-nowrap">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {excelData.rows.length > 5 && (
                      <p className="text-[10px] text-zinc-600 px-3 py-1.5">+{excelData.rows.length - 5} filas más</p>
                    )}

                    {/* Column mapping */}
                    {Object.keys(columnMapping).length > 0 && (
                      <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-900/50">
                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                          <ArrowRightLeft size={9} />
                          <span>Mapeo de columnas</span>
                        </p>
                        <div className="space-y-1">
                          {Object.entries(columnMapping).map(([header, fieldKey]) => {
                            const targetMod = selectedModule;
                            const fields = targetMod ? getFields(targetMod) : [];
                            const field = fields.find(f => f.key === fieldKey);
                            return (
                              <div key={header} className="flex items-center space-x-2 text-[11px]">
                                <span className="text-zinc-400 truncate w-24">{header}</span>
                                <span className="text-zinc-600">→</span>
                                <span className="text-emerald-400 truncate">{field?.label || fieldKey}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Status bar */}
                <div className="flex items-center justify-between mt-1.5">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    {fileInfo && !fileInfo.error && (
                      <span className="text-[10px] text-[#007bff] flex items-center space-x-1 bg-[#007bff]/10 px-2 py-0.5 rounded-full">
                        <File size={9} />
                        <span>{fileInfo.name} ({formatSize(fileInfo.size)})</span>
                      </span>
                    )}
                    {fileInfo?.error && (
                      <span className="text-[10px] text-red-400 flex items-center space-x-1">
                        <AlertTriangle size={9} />
                        <span>{fileInfo.error}</span>
                      </span>
                    )}
                    {!fileInfo && rawText.length > 0 && (
                      <span className="text-[10px] text-zinc-600">{rawText.length} caracteres</span>
                    )}
                    {!excelData && tabularInfo?.isTabular && (
                      <span className="text-[10px] text-emerald-400 flex items-center space-x-1 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <Table size={9} />
                        <span>Tabla detectada ({tabularInfo.records} filas)</span>
                      </span>
                    )}
                    {formatDetected && (
                      <span className="text-[10px] text-violet-400 flex items-center space-x-1 bg-violet-500/10 px-2 py-0.5 rounded-full">
                        <span>{formatDetected.toUpperCase()}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-600 shrink-0">Texto, CSV, Excel, JSON</p>
                </div>
              </div>

              {/* ═══ Quick Load Templates ═══ */}
              {!rawText && (
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2 flex items-center space-x-1">
                    <Zap size={10} />
                    <span>Carga rápida — plantillas</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {getAvailableQuickLoads().slice(0, 4).map(tpl => (
                      <button
                        key={tpl.key}
                        onClick={() => handleQuickLoad(tpl.key)}
                        className="text-left bg-zinc-950 border border-zinc-800 hover:border-[#007bff]/30 rounded-lg p-2.5 transition-colors group"
                      >
                        <span className="text-sm">{tpl.icon}</span>
                        <p className="text-[11px] text-zinc-400 group-hover:text-white mt-1 transition-colors">{tpl.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ━━━ PASO 2: PREVIEW ━━━ */}
          {step === 'preview' && (
            <div className="space-y-4">
              {/* Módulo detectado / selector */}
              {!moduleName && detectedModules.length > 0 && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Módulo detectado</p>
                    {activeSector && activeSector !== 'inicio' && sectors?.[activeSector] && (
                      <span className="text-[10px] text-[#007bff] bg-[#007bff]/10 px-2 py-0.5 rounded-full">
                        {sectors[activeSector].name}
                      </span>
                    )}
                  </div>
                  <select
                    value={selectedModule}
                    onChange={e => handleModuleChange(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#007bff]/50"
                  >
                    {detectedModules.slice(0, 5).map(d => (
                      <option key={d.moduleName} value={d.moduleName}>
                        {d.moduleName} ({d.confidence}% coincidencia)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Disclaimer: datos parecen ser de otro sector */}
              {sectorMismatchWarning && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-3.5 py-2.5 flex items-start space-x-2">
                  <AlertTriangle size={13} className="text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] text-amber-300">
                      El módulo <span className="font-medium">{sectorMismatchWarning.moduleName}</span> pertenece a <span className="font-medium">{sectorMismatchWarning.moduleSector}</span>.
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Estás en el sector {sectorMismatchWarning.currentSector}. Si es intencional, puedes continuar — los datos se guardarán donde indiques.</p>
                  </div>
                </div>
              )}

              {/* Resumen */}
              <div className="flex items-center space-x-3 text-xs">
                <span className="text-green-400">{filledCount} campos extraídos</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-500">{extracted.length - filledCount} sin datos</span>
                {fileInfo && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500 flex items-center space-x-1"><File size={10} /><span>{fileInfo.name}</span></span>
                  </>
                )}
                {aiQuality !== null && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <span className={`flex items-center space-x-1 ${aiQuality >= 70 ? 'text-emerald-400' : aiQuality >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                      <span>{aiQuality}%</span>
                      <span className="text-zinc-500">calidad</span>
                    </span>
                  </>
                )}
              </div>

              {/* ═══ AI ENHANCEMENT PANEL ═══ */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                {/* AI Header + Action */}
                <div className="flex items-center justify-between px-3 py-2.5">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1 rounded-md ${aiStatus === 'done' ? 'bg-violet-500/10' : 'bg-zinc-800'}`}>
                      <Brain size={13} className={aiStatus === 'done' ? 'text-violet-400' : 'text-zinc-500'} />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-300 font-medium">Mejora con IA</p>
                      <p className="text-[10px] text-zinc-600">
                        {aiStatus === 'idle' && 'Claude analiza, corrige e infiere datos faltantes'}
                        {aiStatus === 'loading' && 'Analizando con Claude...'}
                        {aiStatus === 'done' && `${aiEnhancedKeys.size} campo${aiEnhancedKeys.size !== 1 ? 's' : ''} mejorado${aiEnhancedKeys.size !== 1 ? 's' : ''}`}
                        {aiStatus === 'error' && 'Error al conectar — verifica tu API key'}
                      </p>
                    </div>
                  </div>

                  {aiStatus === 'idle' && (
                    <button
                      onClick={handleAiEnhance}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border border-violet-500/20 hover:border-violet-500/30 transition-all"
                    >
                      <Wand2 size={12} />
                      <span>Mejorar</span>
                    </button>
                  )}

                  {aiStatus === 'loading' && (
                    <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[11px] bg-violet-500/5 text-violet-400 border border-violet-500/10">
                      <Loader2 size={12} className="animate-spin" />
                      <span>Analizando...</span>
                    </div>
                  )}

                  {aiStatus === 'done' && (
                    <button
                      onClick={handleAiEnhance}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[10px] text-zinc-500 hover:text-violet-400 transition-colors"
                    >
                      <RefreshCw size={10} />
                      <span>Re-analizar</span>
                    </button>
                  )}

                  {aiStatus === 'error' && (
                    <button
                      onClick={() => { setAiStatus('idle'); setShowApiKeyInput(true); }}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[11px] text-red-400 hover:text-red-300 bg-red-500/5 border border-red-500/10 transition-colors"
                    >
                      <Key size={11} />
                      <span>Configurar Key</span>
                    </button>
                  )}
                </div>

                {/* API Key Input (cuando se necesita) */}
                {showApiKeyInput && (
                  <div className="px-3 pb-3 border-t border-zinc-800/50">
                    <div className="mt-2.5 space-y-2">
                      <p className="text-[10px] text-zinc-500">Ingresa tu API key de Anthropic para usar la mejora con IA</p>
                      <div className="flex space-x-2">
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={e => { setApiKeyInput(e.target.value); setApiKeyValid(null); }}
                          placeholder="sk-ant-..."
                          className={`flex-1 bg-zinc-900 border rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none transition-colors ${apiKeyValid === false ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-700 focus:border-violet-500/50'}`}
                          onKeyDown={e => e.key === 'Enter' && handleSaveApiKey()}
                        />
                        <button
                          onClick={handleSaveApiKey}
                          disabled={!apiKeyInput.trim()}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${apiKeyInput.trim() ? 'bg-violet-600 text-white hover:bg-violet-700' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}
                        >
                          Guardar
                        </button>
                      </div>
                      {apiKeyValid === false && (
                        <p className="text-[10px] text-red-400 flex items-center space-x-1">
                          <AlertTriangle size={9} />
                          <span>API key inválida. Verifica que sea correcta.</span>
                        </p>
                      )}
                      <button
                        onClick={() => { setShowApiKeyInput(false); setApiKeyInput(''); }}
                        className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {/* AI Suggestions */}
                {aiStatus === 'done' && aiSuggestions.length > 0 && (
                  <div className="border-t border-zinc-800/50">
                    <button
                      onClick={() => setShowAiSuggestions(!showAiSuggestions)}
                      className="w-full flex items-center justify-between px-3 py-2 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      <span className="flex items-center space-x-1">
                        <Info size={9} />
                        <span>Sugerencias de la IA ({aiSuggestions.length})</span>
                      </span>
                      {showAiSuggestions ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                    </button>
                    {showAiSuggestions && (
                      <div className="px-3 pb-2.5 space-y-1.5">
                        {aiSuggestions.map((suggestion, i) => (
                          <div key={i} className="flex items-start space-x-2 text-[11px] text-zinc-400 bg-violet-500/5 rounded-lg px-2.5 py-2 border border-violet-500/10">
                            <Sparkles size={10} className="text-violet-400 mt-0.5 shrink-0" />
                            <span>{suggestion}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Campos extraídos */}
              <div className="space-y-2.5">
                {extracted.map((item) => {
                  const conf = CONFIDENCE_CONFIG[item.confidence] || CONFIDENCE_CONFIG.null;
                  const currentValue = editedValues[item.key] !== undefined ? editedValues[item.key] : '';
                  const hasValue = currentValue !== '' && currentValue !== null && currentValue !== undefined;

                  return (
                    <div key={item.key} className={`border rounded-xl p-3 transition-colors ${hasValue ? conf.border : 'border-zinc-800'} ${hasValue ? conf.bg : 'bg-zinc-950'}`}>
                      {/* Label + confidence + AI badge */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-1.5">
                          <label className="text-xs text-zinc-300 font-medium">{item.label}</label>
                          {aiEnhancedKeys.has(item.key) && (
                            <span className="text-[9px] text-violet-400 bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 rounded-full flex items-center space-x-0.5">
                              <Wand2 size={8} />
                              <span>IA</span>
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] ${conf.color} flex items-center space-x-1`}>
                          <span>{conf.icon}</span>
                          <span>{conf.label}</span>
                        </span>
                      </div>

                      {/* Input editable */}
                      <input
                        type="text"
                        value={currentValue}
                        onChange={e => updateField(item.key, e.target.value)}
                        placeholder={item.value === null ? 'No encontrado — completar manualmente' : ''}
                        className={`w-full bg-zinc-900/50 border border-zinc-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/50 transition-colors ${!hasValue ? 'border-dashed' : ''}`}
                      />

                      {/* Fuente del dato */}
                      {item.source && (
                        <p className="text-[10px] text-zinc-600 mt-1.5 flex items-start space-x-1">
                          <FileText size={9} className="mt-0.5 shrink-0" />
                          <span className="italic">"{item.source}"</span>
                        </p>
                      )}

                      {/* AI reason */}
                      {item.aiReason && aiEnhancedKeys.has(item.key) && (
                        <p className="text-[10px] text-violet-400/70 mt-1 flex items-start space-x-1">
                          <Brain size={9} className="mt-0.5 shrink-0" />
                          <span className="italic">{item.aiReason}</span>
                        </p>
                      )}

                      {/* Warning de validación */}
                      {item.warning && (
                        <p className="text-[10px] text-yellow-500 mt-1 flex items-center space-x-1">
                          <AlertTriangle size={9} />
                          <span>{item.warning}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ━━━ PASO 3: CONFIRMACIÓN ━━━ */}
          {step === 'done' && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto">
                <CheckCircle2 size={32} className="text-green-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg">{savedCount > 0 ? 'Datos importados' : 'Sin cambios'}</h3>
                <p className="text-zinc-400 text-sm mt-1">
                  {savedCount > 0 && <><span className="text-green-400 font-medium">{savedCount} campos</span> actualizados</>}
                  {savedCount > 0 && skippedCount > 0 && ' · '}
                  {skippedCount > 0 && <><span className="text-zinc-500">{skippedCount} campos</span> sin datos</>}
                </p>
              </div>
              <p className="text-xs text-zinc-600">Los valores se aplicaron a {selectedModule}</p>

              {/* AI Summary */}
              {aiSummary && (
                <div className="bg-violet-500/5 border border-violet-500/15 rounded-xl p-3 text-left mx-4 mt-2">
                  <p className="text-[10px] text-violet-400 flex items-center space-x-1 mb-1.5 font-medium">
                    <Brain size={10} />
                    <span>Resumen IA</span>
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed">{aiSummary}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ═══ FOOTER ═══ */}
        <div className="p-4 pt-3 border-t border-zinc-800">
          {step === 'input' && (
            <button
              onClick={handleAnalyze}
              disabled={!rawText.trim()}
              className={`w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center space-x-2 transition-all ${rawText.trim() ? 'bg-[#007bff] text-white hover:bg-[#0056b3] shadow-[0_0_15px_rgba(0,123,255,0.3)]' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}
            >
              <Search size={16} />
              <span>Analizar y Extraer</span>
            </button>
          )}

          {step === 'preview' && (
            <div className="flex space-x-3">
              <button
                onClick={() => setStep('input')}
                className="flex-1 py-3 rounded-xl text-sm font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors flex items-center justify-center space-x-2"
              >
                <ArrowLeft size={14} />
                <span>Volver</span>
              </button>
              <button
                onClick={handleConfirm}
                disabled={filledCount === 0}
                className={`flex-[2] py-3 rounded-xl text-sm font-medium flex items-center justify-center space-x-2 transition-all ${filledCount > 0 ? 'bg-green-600 text-white hover:bg-green-700 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}
              >
                <CheckCircle2 size={16} />
                <span>Confirmar {filledCount} campos</span>
              </button>
            </div>
          )}

          {step === 'done' && (
            <button
              onClick={handleClose}
              className="w-full py-3 rounded-xl text-sm font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
