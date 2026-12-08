
import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Users,
  Calculator,
  Megaphone,
  Globe,
  Scale,
  ChevronDown,
  Activity,
  Calendar,
  MessageSquare,
  Database,
  Briefcase,
  ShieldAlert,
  BarChart3,
  Search,
  Bell,
  Zap,
  LayoutDashboard,
  TrendingUp,
  ArrowRight,
  Sparkles,
  X,
  Send,
  Command,
  Target,
  Eye,
  MousePointerClick,
  Mail,
  Share2,
  FileText,
  DollarSign,
  Filter,
  Layers,
  Server,
  Shield,
  Clock,
  GitBranch,
  Terminal,
  Cpu,
  HardDrive,
  Wifi,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Download,
  Printer,
  Plus,
  Pencil,
  Save,
  Trash2,
  Upload
} from 'lucide-react';
import LoginPage from './LoginPage';
import ImportModal from './ImportModal';
import SettingsModal from './SettingsModal';

import {
  basicSearches,
  mockNotifications,
  initialTalentData,
  initialAttendanceData,
  initialPreferencesData,
  initialRequestsData,
  initialTrainingData,
  campaignsData,
  socialData,
  emailData,
  leadFunnelData,
  seoData,
  contentData,
  roiAttributionData,
  webAssetsData,
  serversData,
  deploymentsData,
  securityData,
  monitoringData,
  iaModificationsData,
} from './data/mockData.js';

const sectors = {
  inicio: {
    id: 'inicio',
    name: 'Vista General',
    type: 'Dashboard Global',
    icon: LayoutDashboard,
    color: 'text-[#007bff]',
    bg: 'bg-[#007bff]/10',
    border: 'border-[#007bff]/20'
  },
  ia: {
    id: 'ia',
    name: 'Inteligencia Artificial',
    type: '30% Autónomo',
    icon: Brain,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: '142 Leads Procesados • $5.4M Recuperados',
    health: 98,
    modules: [
      { name: 'CRM Automático', icon: Database, status: 'Activo' },
      { name: 'Ventas (Cierres)', icon: Zap, status: 'Activo' },
      { name: 'Agenda Inteligente', icon: Calendar, status: 'Sincronizado' },
      { name: 'Gestión de Leads', icon: MessageSquare, status: 'Activo' },
      { name: 'Inventarios', icon: Briefcase, status: 'Conectado' }
    ]
  },
  gestion: {
    id: 'gestion',
    name: 'Gestión de Personal',
    type: 'Híbrido',
    icon: Users,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: '42 Empleados Activos • 3 Solicitudes',
    health: 85,
    modules: [
      { name: 'Gestión de Talentos', icon: Users, status: 'Requiere Revisión' },
      { name: 'Asistencias', icon: Calendar, status: 'Activo' },
      { name: 'Preferencias', icon: Activity, status: 'Activo' },
      { name: 'Quejas y Solicitudes', icon: MessageSquare, status: '3 Nuevas' },
      { name: 'Capacitación', icon: Brain, status: 'En curso' }
    ]
  },
  conta: {
    id: 'conta',
    name: 'Contabilidad',
    type: 'Centro Financiero',
    icon: Calculator,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: 'Margen +12% • Cierre Contable Exitoso',
    health: 100,
    modules: [
      { name: 'Resumen Ejecutivo', icon: TrendingUp, status: 'Actualizado' },
      { name: 'Estado de Resultados (P&L)', icon: BarChart3, status: 'Cerrado' },
      { name: 'Balance General', icon: Scale, status: 'Cuadrado' },
      { name: 'Flujo de Caja', icon: Activity, status: 'Positivo' },
      { name: 'Análisis de Variaciones', icon: ArrowRight, status: 'Revisado' },
      { name: 'Indicadores Financieros', icon: Calculator, status: 'Saludable' },
      { name: 'Cartera y CxC', icon: Users, status: 'Alerta Media' },
      { name: 'Deuda y Capital', icon: ShieldAlert, status: 'Controlado' },
      { name: 'Proyecciones y Forecast', icon: Brain, status: 'Simulado' },
      { name: 'Notas de Gestión', icon: MessageSquare, status: '3 Nuevas' }
    ]
  },
  mkt: {
    id: 'mkt',
    name: 'Marketing',
    type: 'Growth Engine',
    icon: Megaphone,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: '4 Campañas • ROAS 6.57x • 22 Clientes Q2',
    health: 92,
    modules: [
      { name: 'Dashboard de Campañas', icon: Target, status: '3 Activas' },
      { name: 'Performance Ads', icon: MousePointerClick, status: 'Optimizando' },
      { name: 'SEO & Orgánico', icon: Search, status: '+14.5%' },
      { name: 'Redes Sociales', icon: Share2, status: '28.4k Seguidores' },
      { name: 'Email Marketing', icon: Mail, status: '34.2% Open Rate' },
      { name: 'Generación de Leads', icon: Filter, status: '890 Leads' },
      { name: 'Content & Branding', icon: FileText, status: '6 Activos' },
      { name: 'ROI & Atribución', icon: DollarSign, status: 'ROAS 6.57x' }
    ]
  },
  web: {
    id: 'web',
    name: 'Infraestructura Web',
    type: 'DevOps & Platform',
    icon: Globe,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: 'Uptime 99.97% • 5 Activos • 0 Incidentes Críticos',
    health: 98,
    modules: [
      { name: 'Activos Digitales', icon: Database, status: '5 Activos' },
      { name: 'Servidores & Cloud', icon: Server, status: 'Healthy' },
      { name: 'Deployments & CI/CD', icon: GitBranch, status: '6 Recientes' },
      { name: 'Seguridad & SSL', icon: Shield, status: 'Score 92' },
      { name: 'Monitoreo & Uptime', icon: Activity, status: '99.97%' },
      { name: 'Modificaciones IA', icon: Brain, status: '5 Acciones' },
      { name: 'Costos & Recursos', icon: DollarSign, status: '$990/mes' }
    ]
  },
  legal: {
    id: 'legal',
    name: 'Departamento Legal',
    type: 'Manual',
    icon: Scale,
    color: 'text-white',
    activeColor: 'text-[#007bff]',
    bg: 'bg-zinc-900',
    activeBg: 'bg-[#007bff]/10',
    border: 'border-zinc-800',
    summary: '2 Contratos en Revisión • 0 Riesgos',
    health: 90,
    modules: [
      { name: 'Revisión de Contratos', icon: Briefcase, status: '2 Pendientes' },
      { name: 'Cumplimiento', icon: ShieldAlert, status: 'Verificado' }
    ]
  }
};

/**
 * Converts a backend-hydrated entry { __id, __createdAt, ...data }
 * into the local shape { id, date, fields: [{label, value}] }
 * that the generic entry renderer expects.
 *
 * @param {object} entry        - Backend entry with __id, __createdAt and data keys
 * @param {string} moduleName   - Used to look up label mapping in fieldConfigs
 * @param {object} [fieldConfigs] - moduleFieldConfigs dict { [name]: {fields:[{key,label}]} }
 */
function backendEntryToLocalShape(entry, moduleName, fieldConfigs) {
  if (!entry) return { id: String(Date.now()), date: '', fields: [] };
  // Already in local shape — pass through untouched
  if (Array.isArray(entry.fields)) return entry;

  const id   = entry.__id   ?? entry.id ?? String(Date.now());
  const date = entry.__createdAt ? String(entry.__createdAt).slice(0, 10) : '';

  const config = fieldConfigs?.[moduleName];
  let fields;
  if (config?.fields?.length) {
    // Preserve declared field order and human-readable labels
    fields = config.fields.map((f) => ({
      label: f.label,
      value: entry[f.key] == null ? '' : String(entry[f.key]),
    }));
  } else {
    // Fallback: expose all non-__ keys as raw key/value pairs
    fields = Object.entries(entry)
      .filter(([k]) => !k.startsWith('__'))
      .map(([k, v]) => ({ label: k, value: v == null ? '' : String(v) }));
  }

  return { id, date, fields };
}

const App = () => {
  // ─── AUTH STATE (real backend con JWT) ────────────────────
  // Inicializa desde localStorage (tokens) — luego validamos con /auth/me
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem('bizos_access_token');
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bizos_user') || 'null'); }
    catch { return null; }
  });
  const [currentOrg, setCurrentOrg] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bizos_org') || 'null'); }
    catch { return null; }
  });
  const [authChecking, setAuthChecking] = useState(false);

  // ─── BACKEND SYNC STATE ───────────────────────────────────
  // 'idle' antes del primer intento, 'syncing' durante hidratación,
  // 'synced' si OK, 'offline' si el backend está caído (la app sigue
  // funcionando con datos locales).
  const [syncStatus, setSyncStatus] = useState('idle');
  const [syncError, setSyncError] = useState(null);

  // Validar token al iniciar la app
  useEffect(() => {
    let cancelled = false;
    if (isLoggedIn && currentUser) {
      // Importar dinámicamente para no romper si el archivo no carga
      setAuthChecking(true);
      import('./api/auth.js').then(({ getMe }) => {
        getMe()
          .then(({ user, org }) => {
            if (cancelled) return;
            setCurrentUser(user);
            setCurrentOrg(org);
          })
          .catch(() => {
            // Token inválido o backend caído — mantener sesión local pero marcar para retry
            if (cancelled) return;
          })
          .finally(() => {
            if (!cancelled) setAuthChecking(false);
          });
      });
    }
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listener: si el cliente API emite 'auth:expired' → logout
  useEffect(() => {
    const handler = () => {
      setIsLoggedIn(false);
      setCurrentUser(null);
      setCurrentOrg(null);
      setSyncStatus('idle');
    };
    window.addEventListener('auth:expired', handler);
    return () => window.removeEventListener('auth:expired', handler);
  }, []);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeSector, setActiveSector] = useState('inicio');

  // ─── PLAN / TIER GATING ───────────────────────────────────
  // planInfo.sectors = sectores habilitados por el tier de la org.
  // null = aún no cargado o backend caído → no se bloquea nada
  // (el backend igual rechaza con 403; esto es solo UX).
  const [planInfo, setPlanInfo] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!isLoggedIn || !currentOrg) { setPlanInfo(null); return; }
    import('./api/orgs.js')
      .then((m) => m.getPlanInfo())
      .then((info) => { if (!cancelled) setPlanInfo(info); })
      .catch(() => { if (!cancelled) setPlanInfo(null); });
    return () => { cancelled = true; };
  }, [isLoggedIn, currentOrg?.id]);

  const isSectorLocked = (sectorId) =>
    sectorId !== 'inicio' && planInfo?.sectors && !planInfo.sectors.includes(sectorId);

  // Si el sector activo quedó fuera del plan (p.ej. downgrade), volver al inicio
  useEffect(() => {
    if (isSectorLocked(activeSector)) setActiveSector('inicio');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planInfo, activeSector]);

  const [isAiChatOpen, setIsAiChatOpen] = useState(false); 
  const [expandedSector, setExpandedSector] = useState(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false); 
  const [shouldRenderSearch, setShouldRenderSearch] = useState(false); 
  const [isSearchClosing, setIsSearchClosing] = useState(false); 
  
  const [searchTerm, setSearchTerm] = useState(''); 
  const [selectedSearchId, setSelectedSearchId] = useState(null); 

  const [shouldRenderAi, setShouldRenderAi] = useState(false);
  const [isAiClosing, setIsAiClosing] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMessages, setAiMessages] = useState([]);
  const [aiTyping, setAiTyping] = useState(false);
  const aiChatEndRef = useRef(null);
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [dataEntryModal, setDataEntryModal] = useState(null); // { moduleName, mode: 'add'|'edit', editIndex? }
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [importModal, setImportModal] = useState(null); // null | { moduleName? } — sistema de importación inteligente

  // Data arrays como estado mutable (Gestión de Personal)
  const [talentData, setTalentData] = useState(initialTalentData);
  const [attendanceData, setAttendanceData] = useState(initialAttendanceData);
  const [preferencesData, setPreferencesData] = useState(initialPreferencesData);
  const [requestsData, setRequestsData] = useState(initialRequestsData);
  const [trainingData, setTrainingData] = useState(initialTrainingData);

  // Registros personalizados para módulos sin data arrays dedicados (Conta, Mkt, Web)
  const [customEntries, setCustomEntries] = useState({});

  // KPIs editables — valores base que el usuario puede modificar
  const [kpiValues, setKpiValues] = useState({
    // Dashboard Global
    capitalRecuperado: '$5,420,000', saludOperativa: 96,
    // Gestión de Personal — Talentos
    gpColaboradores: 42, gpDesempeno: 86, gpRiesgoFuga: 2, gpBrechasSkills: 8,
    // Gestión de Personal — Asistencias
    gpTasaAsistencia: '96.2%', gpPuntualidad: '87%', gpHorasExtra: '55.7', gpIncidencias: '5',
    // Gestión de Personal — Preferencias
    gpEnps: '+42', gpEngagement: '76%', gpSatisfaccion: '82%', gpUltimaEncuesta: '12d',
    // Contabilidad — Resumen Ejecutivo
    ctIngresos: '$14.2M', ctMargenEbitda: '28.5%', ctFlujoCaja: '$3.1M', ctDso: '45d',
    // Contabilidad — P&L
    ctIngresosOp: '$10,000,000', ctCogs: '$4,000,000', ctMargenBruto: '$6,000,000', ctOpex: '$3,000,000', ctEbitda: '$3,000,000', ctUtilidadNeta: '$2,000,000',
    // Contabilidad — Balance General
    ctActivos: '$10M', ctPasivos: '$5M', ctPatrimonio: '$5M', ctCapitalTrabajo: '$1.5M',
    // Contabilidad — Flujo de Caja
    ctFlujoOp: '+$500k', ctFlujoInversion: '-$150k', ctFlujoFinanciero: '-$50k',
    // Contabilidad — Deuda
    ctWacc: '8.4%',
    // Marketing — Campañas
    mkInversion: '$280k', mkLeads: '409', mkCpa: '$456', mkRoas: '6.57x',
    // Marketing — Performance Ads
    mkGastoAds: '$250k', mkImpresiones: '5.4M',
    // Infra Web — Activos Digitales
    iwActivos: '5', iwUptime: '99.67%', iwRequests: '144.6k', iwErrores: '28',
    // Infra Web — Servidores
    iwServidores: '4', iwCostoMensual: '$990', iwCpuProm: '34%', iwAlertas: '2',
    // Infra Web — Monitoreo
    iwUptimeGlobal: '99.67%', iwLatencia: '289ms', iwErrorRate: '0.018%', iwIncidentes: '3',
    // Infra Web — Costos
    iwCostoTotal: '$990', iwCostoRequest: '$0.007', iwTendencia: '-2.1%', iwAhorroYtd: '$580',
  });

  // ─── HIDRATACIÓN DESDE EL BACKEND ─────────────────────────
  // Después del login (o si ya hay sesión al recargar), descarga
  // entries y KPIs guardados y los mergea con los mocks. Si el
  // backend está caído, la app sigue funcionando con los datos
  // locales (modo "offline").
  useEffect(() => {
    let cancelled = false;
    if (!isLoggedIn || !currentOrg) return;

    setSyncStatus('syncing');
    setSyncError(null);

    import('./api/sync.js')
      .then(async (syncMod) => {
        const { hydrateFromBackend, flattenKpis, pushModuleEntry } = syncMod;
        const result = await hydrateFromBackend();
        if (cancelled) return;

        // ─── Datasets de Personal: separar de customEntries ──
        // hydrateFromBackend trajo todo en entriesByModule. Los 5
        // módulos de Personal NO deben ir a customEntries (tienen
        // su propio state). Los extraemos.
        const personalConfig = [
          { name: 'Gestión de Talentos', mocks: initialTalentData, setter: setTalentData },
          { name: 'Asistencias', mocks: initialAttendanceData, setter: setAttendanceData },
          { name: 'Preferencias', mocks: initialPreferencesData, setter: setPreferencesData },
          { name: 'Quejas y Solicitudes', mocks: initialRequestsData, setter: setRequestsData },
          { name: 'Capacitación', mocks: initialTrainingData, setter: setTrainingData },
        ];
        const personalNames = new Set(personalConfig.map((p) => p.name));

        // customEntries: todo lo que NO es de Personal
        // IMPORTANTE: la UI espera entries con shape { id, date, fields: [{label,value}] }
        // pero el backend devuelve { __id, __createdAt, ...data }. Transformamos
        // usando el moduleFieldConfigs correspondiente para mantener el orden y
        // los labels que la UI usa.
        const customOnly = Object.fromEntries(
          Object.entries(result.entriesByModule)
            .filter(([k]) => !personalNames.has(k))
            .map(([moduleName, entries]) => [
              moduleName,
              entries.map((e) => backendEntryToLocalShape(e, moduleName, moduleFieldConfigs)),
            ])
        );
        if (Object.keys(customOnly).length > 0) {
          setCustomEntries((prev) => ({ ...prev, ...customOnly }));
        }

        // KPIs: igual que antes
        const flat = flattenKpis(result.kpisByModule);
        if (Object.keys(flat).length > 0) {
          setKpiValues((prev) => ({ ...prev, ...flat }));
        }

        // ─── Personal: hidratar o sembrar ──────────────────────
        // Si el módulo del backend tiene entries → usarlos.
        // Si está vacío → sembrar los mocks (primera vez de la org).
        // Si el backend NO devolvió el módulo (sector fuera del plan),
        // no intentar sembrarlo: el backend lo rechazaría con 403.
        const backendModules = new Set((result.modules || []).map((m) => m.name));
        await Promise.all(personalConfig.map(async ({ name, mocks, setter }) => {
          if (!backendModules.has(name)) return;
          const entries = result.entriesByModule[name] || [];
          if (entries.length > 0) {
            // Ya hidratado: los items en entriesByModule ya tienen __id
            // (vienen de sync.js con la forma { __id, __createdAt, ...data }).
            if (!cancelled) setter(entries);
          } else if (mocks && mocks.length > 0) {
            // Vacío → sembrar los mocks
            const seeded = await Promise.all(
              mocks.map((m) => pushModuleEntry(name, m).then((res) => res.ok ? res.item : { ...m }))
            );
            if (!cancelled) setter(seeded);
          }
        }));

        if (result.errors.length > 0 && Object.keys(result.entriesByModule).length === 0 && Object.keys(result.kpisByModule).length === 0) {
          setSyncStatus('offline');
          setSyncError(result.errors[0]?.message || 'No se pudo conectar');
        } else {
          setSyncStatus('synced');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setSyncStatus('offline');
        setSyncError(err?.message || 'Error de conexión');
      });

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, currentOrg?.id]);

  // NUEVO ESTADO: Animación en 3 fases para los Módulos Internos
  const [moduleAnimation, setModuleAnimation] = useState({ index: null, phase: 'idle' });
  const [expandedPrefIndex, setExpandedPrefIndex] = useState(null); // NUEVO ESTADO PARA PREFERENCIAS
  const [expandedReqIndex, setExpandedReqIndex] = useState(null);
  const [expandedTalentIndex, setExpandedTalentIndex] = useState(null);
  const [expandedAttIndex, setExpandedAttIndex] = useState(null);
  const [expandedSeoIndex, setExpandedSeoIndex] = useState(null);
  const [expandedWebIndex, setExpandedWebIndex] = useState(null);

  const dropdownRef = useRef(null);
  const notificationsRef = useRef(null);
  const searchRef = useRef(null);
  const aiRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target) && !event.target.closest('.search-trigger-btn')) {
        setIsSearchOpen(false);
      }
      if (aiRef.current && !aiRef.current.contains(event.target) && !event.target.closest('.ai-trigger-btn')) {
        setIsAiChatOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (jobLauncherRef.current && !jobLauncherRef.current.contains(event.target)) {
        setShowJobLauncher(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ─── HANDLER DE LOGOUT ────────────────────────────────────
  // Revoca el refresh token en el backend (más seguro que solo
  // borrar tokens locales) y limpia el estado de la app.
  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setIsUserMenuOpen(false);

    try {
      const { logout } = await import('./api/auth.js');
      await logout();
    } catch {
      // logout local de fallback ya está en el catch del api
    }

    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentOrg(null);
    setSyncStatus('idle');
    setSyncError(null);
    setIsLoggingOut(false);
  };

  // ═══════════════════════════════════════════════════════════════
  //  RECALCULAR KPIS FINANCIEROS
  //
  //  Lee inputs del estado actual (kpiValues + entries de Balance/CxC)
  //  los manda al backend, y mergea los KPIs derivados que vuelven
  //  (EBITDA, Margen EBITDA, Utilidad Neta, Flujo Caja Libre, DSO,
  //  Capital de Trabajo, Patrimonio, ROE, etc).
  // ═══════════════════════════════════════════════════════════════
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalcMessage, setRecalcMessage] = useState(null);

  // ─── INSIGHTS POR SECTOR (Phase B.4) ──────────────────────
  // Cache por sector — evita re-fetch innecesarios al alternar.
  const [sectorInsights, setSectorInsights] = useState({});
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState(null);
  const [insightsCollapsed, setInsightsCollapsed] = useState(false);

  // ─── IA JOBS (Phase C) ─────────────────────────────────────
  const [jobs, setJobs] = useState([]);
  const [jobStats, setJobStats] = useState({
    pending: 0, running: 0, pending_approval: 0, done: 0, failed: 0, cancelled: 0,
  });
  const [jobTypes, setJobTypes] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [executingType, setExecutingType] = useState(null);
  const [jobActionMessage, setJobActionMessage] = useState(null);
  const [showJobLauncher, setShowJobLauncher] = useState(false);
  const jobLauncherRef = useRef(null);

  // ─── NOTIFICACIONES REALES (Phase C.5) ────────────────────
  const [notificationsList, setNotificationsList] = useState([]);
  const [notificationsCount, setNotificationsCount] = useState(0);

  const collectFinanceInputs = () => {
    // 1. Lo que ya está en los KPIs visibles (P&L + Balance + Flujo)
    const inputs = {
      ingresos: kpiValues.ctIngresosOp || kpiValues.ctIngresos,
      cogs: kpiValues.ctCogs,
      opex: kpiValues.ctOpex,
      activos: kpiValues.ctActivos,
      pasivos: kpiValues.ctPasivos,
      capitalContable: kpiValues.ctPatrimonio,
      flujoOperativo: kpiValues.ctFlujoOp,
      flujoInversion: kpiValues.ctFlujoInversion,
      flujoFinanciero: kpiValues.ctFlujoFinanciero,
    };

    // 2. Augment desde el último entry de Balance General (campos circulantes)
    const balanceEntries = customEntries['Balance General'] || [];
    if (balanceEntries.length > 0) {
      const latest = balanceEntries[balanceEntries.length - 1];
      const f = Object.fromEntries((latest.fields || []).map((x) => [x.label, x.value]));
      if (f['Activos Circulantes']) inputs.activoCirculante = f['Activos Circulantes'];
      if (f['Pasivos Corto Plazo']) inputs.pasivoCirculante = f['Pasivos Corto Plazo'];
    }

    // 3. cxc = suma de Cartera y CxC NO pagada
    const cxcEntries = customEntries['Cartera y CxC'] || [];
    if (cxcEntries.length > 0) {
      let total = 0;
      cxcEntries.forEach((e) => {
        const f = Object.fromEntries((e.fields || []).map((x) => [x.label, x.value]));
        if (f['Estado'] !== 'Pagada') {
          const monto = parseFloat(String(f['Monto'] || '').replace(/[$,\s]/g, '')) || 0;
          total += monto;
        }
      });
      if (total > 0) inputs.cxc = total;
    }

    // Limpiar nullish/empty
    return Object.fromEntries(
      Object.entries(inputs).filter(([, v]) => v != null && v !== '')
    );
  };

  const handleRecalculateFinance = async () => {
    if (isRecalculating) return;
    if (!isLoggedIn || !currentOrg) {
      setRecalcMessage({ type: 'error', text: 'Necesitas iniciar sesión para recalcular.' });
      setTimeout(() => setRecalcMessage(null), 4000);
      return;
    }
    setIsRecalculating(true);
    setRecalcMessage(null);
    try {
      const inputs = collectFinanceInputs();
      if (Object.keys(inputs).length === 0) {
        setRecalcMessage({ type: 'error', text: 'No hay datos financieros para recalcular.' });
        setIsRecalculating(false);
        setTimeout(() => setRecalcMessage(null), 4000);
        return;
      }
      const { calculate } = await import('./api/finance.js');
      const res = await calculate(inputs);
      if (res?.computed && Object.keys(res.computed).length > 0) {
        setKpiValues((prev) => ({ ...prev, ...res.computed }));
        setSyncStatus('synced');
        setRecalcMessage({
          type: 'success',
          text: `${Object.keys(res.computed).length} KPIs recalculados`,
        });
      } else {
        setRecalcMessage({ type: 'error', text: 'Sin valores para calcular' });
      }
    } catch (err) {
      setSyncStatus('offline');
      setRecalcMessage({ type: 'error', text: err?.message || 'Error al recalcular' });
    } finally {
      setIsRecalculating(false);
      setTimeout(() => setRecalcMessage(null), 4000);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsAiChatOpen(prev => !prev);
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      setShouldRenderSearch(true);
      setIsSearchClosing(false);
      setSearchTerm('');
      setSelectedSearchId(null);
    } else if (shouldRenderSearch) {
      setIsSearchClosing(true);
      const timer = setTimeout(() => {
        setShouldRenderSearch(false);
        setIsSearchClosing(false);
      }, 1200); 
      return () => clearTimeout(timer);
    }
  }, [isSearchOpen, shouldRenderSearch]);

  useEffect(() => {
    if (isAiChatOpen) {
      setShouldRenderAi(true);
      setIsAiClosing(false);
      setAiPrompt('');
    } else if (shouldRenderAi) {
      setIsAiClosing(true);
      const timer = setTimeout(() => {
        setShouldRenderAi(false);
        setIsAiClosing(false);
      }, 850); 
      return () => clearTimeout(timer);
    }
  }, [isAiChatOpen, shouldRenderAi]);

  // Restablecer el módulo si se cambia de sector
  useEffect(() => {
    setModuleAnimation({ index: null, phase: 'idle' });
    setExpandedPrefIndex(null);
    setExpandedReqIndex(null);
    setExpandedTalentIndex(null);
    setExpandedAttIndex(null);
    setExpandedSeoIndex(null);
    setExpandedWebIndex(null);
  }, [activeSector]);

  // ─── FETCH INSIGHTS POR SECTOR ────────────────────────────
  // Sectores soportados por el backend (resto se omiten silenciosamente).
  const ANALYZED_SECTORS = ['conta', 'gestion', 'mkt'];
  useEffect(() => {
    if (!isLoggedIn || !currentOrg) return;
    if (!ANALYZED_SECTORS.includes(activeSector)) return;
    // Evitar re-fetch si ya tenemos cache reciente (<2 min)
    const cached = sectorInsights[activeSector];
    if (cached && Date.now() - cached._fetchedAt < 120000) return;

    let cancelled = false;
    setInsightsLoading(true);
    setInsightsError(null);

    import('./api/intelligence.js')
      .then(({ analyze }) => analyze({ sector: activeSector }))
      .then((res) => {
        if (cancelled) return;
        setSectorInsights((prev) => ({
          ...prev,
          [activeSector]: { ...res, _fetchedAt: Date.now() },
        }));
      })
      .catch((err) => {
        if (cancelled) return;
        setInsightsError(err?.message || 'No se pudieron cargar los insights');
      })
      .finally(() => {
        if (!cancelled) setInsightsLoading(false);
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSector, isLoggedIn, currentOrg?.id]);

  // Refrescar insights del sector activo (usado por el botón "Actualizar")
  const refreshInsights = () => {
    if (!isLoggedIn || !currentOrg) return;
    if (!ANALYZED_SECTORS.includes(activeSector)) return;
    setInsightsLoading(true);
    setInsightsError(null);
    import('./api/intelligence.js')
      .then(({ analyze }) => analyze({ sector: activeSector }))
      .then((res) => {
        setSectorInsights((prev) => ({
          ...prev,
          [activeSector]: { ...res, _fetchedAt: Date.now() },
        }));
      })
      .catch((err) => setInsightsError(err?.message || 'Error al refrescar'))
      .finally(() => setInsightsLoading(false));
  };

  // ═══════════════════════════════════════════════════════════════
  //  IA JOBS — Loaders, polling y acciones (Phase C)
  // ═══════════════════════════════════════════════════════════════
  const loadJobsData = async () => {
    if (!isLoggedIn || !currentOrg) return;
    setJobsLoading(true);
    try {
      const jobsApi = await import('./api/jobs.js');
      const [list, stats, typesResp] = await Promise.all([
        jobsApi.listJobs({ limit: 30 }),
        jobsApi.getStats(),
        jobsApi.listTypes(),
      ]);
      setJobs(list.jobs || []);
      setJobStats(stats.counts || {});
      setJobTypes(typesResp.types || []);
    } catch (err) {
      console.error('[jobs] load failed:', err);
    } finally {
      setJobsLoading(false);
    }
  };

  // Auto-load al login + polling cada 4s mientras hay jobs activos
  useEffect(() => {
    if (!isLoggedIn || !currentOrg) return;
    loadJobsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, currentOrg?.id]);

  useEffect(() => {
    if (!isLoggedIn || !currentOrg) return;
    const hasActive = jobStats.pending > 0 || jobStats.running > 0;
    if (!hasActive) return;
    const t = setInterval(loadJobsData, 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobStats.pending, jobStats.running, isLoggedIn, currentOrg?.id]);

  const handleCreateJob = async (type) => {
    if (executingType) return;
    setExecutingType(type);
    setJobActionMessage(null);
    setShowJobLauncher(false);
    try {
      const { createJob } = await import('./api/jobs.js');
      const job = await createJob(type);
      setJobActionMessage({ type: 'success', text: `Job "${job.title}" creado — el runner lo ejecutará en segundos.` });
      // Optimistic update + recargar
      await loadJobsData();
    } catch (err) {
      setJobActionMessage({ type: 'error', text: err?.message || 'No se pudo crear el job' });
    } finally {
      setExecutingType(null);
      setTimeout(() => setJobActionMessage(null), 5000);
    }
  };

  const handleApproveJob = async (jobId) => {
    try {
      const { approveJob } = await import('./api/jobs.js');
      await approveJob(jobId);
      setJobActionMessage({ type: 'success', text: 'Job aprobado.' });
      await loadJobsData();
      await loadNotifications();
    } catch (err) {
      setJobActionMessage({ type: 'error', text: err?.message || 'No se pudo aprobar' });
    } finally {
      setTimeout(() => setJobActionMessage(null), 4000);
    }
  };

  const handleCancelJob = async (jobId) => {
    if (!confirm('¿Seguro que quieres cancelar este job?')) return;
    try {
      const { cancelJob } = await import('./api/jobs.js');
      await cancelJob(jobId);
      setJobActionMessage({ type: 'success', text: 'Job cancelado.' });
      await loadJobsData();
    } catch (err) {
      setJobActionMessage({ type: 'error', text: err?.message || 'No se pudo cancelar' });
    } finally {
      setTimeout(() => setJobActionMessage(null), 4000);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  //  NOTIFICACIONES REALES (Phase C.5)
  // ═══════════════════════════════════════════════════════════════
  const loadNotifications = async () => {
    if (!isLoggedIn || !currentOrg) return;
    try {
      const notifApi = await import('./api/notifications.js');
      const [list, count] = await Promise.all([
        notifApi.listNotifications({ limit: 30 }),
        notifApi.unreadCount(),
      ]);
      setNotificationsList(list.notifications || []);
      setNotificationsCount(count.count || 0);
    } catch (err) {
      console.error('[notifications] load failed:', err);
    }
  };

  // Auto-load + SSE real-time con fallback a polling
  useEffect(() => {
    if (!isLoggedIn || !currentOrg) return;
    loadNotifications();

    // ── SSE: conectar al stream de eventos ──────────────────
    const token = localStorage.getItem('bizos_access_token');
    let es = null;
    let fallbackTimer = null;

    if (token) {
      try {
        const base = import.meta.env?.VITE_API_BASE_URL ?? '';
        es = new EventSource(`${base}/orgs/${currentOrg.id}/events?token=${encodeURIComponent(token)}`);

        es.addEventListener('notification', () => {
          // Nueva notificación — refrescar inmediatamente
          loadNotifications();
        });

        es.addEventListener('job:updated', (evt) => {
          try {
            const data = JSON.parse(evt.data);
            // Refrescar la lista de jobs si estamos en ese sector
            if (data.status) loadJobs();
          } catch { /* ignore parse errors */ }
          // También refrescar notificaciones (el job pudo generar una)
          loadNotifications();
        });

        es.onerror = () => {
          // SSE desconectado — activar polling como fallback
          if (!fallbackTimer) {
            fallbackTimer = setInterval(loadNotifications, 30000);
          }
        };

        es.onopen = () => {
          // SSE reconectado — desactivar polling fallback
          if (fallbackTimer) {
            clearInterval(fallbackTimer);
            fallbackTimer = null;
          }
        };
      } catch {
        // EventSource no disponible — usar polling
        fallbackTimer = setInterval(loadNotifications, 30000);
      }
    } else {
      fallbackTimer = setInterval(loadNotifications, 30000);
    }

    return () => {
      if (es) { es.close(); es = null; }
      if (fallbackTimer) clearInterval(fallbackTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, currentOrg?.id]);

  const handleMarkAllRead = async () => {
    try {
      const { markAllRead } = await import('./api/notifications.js');
      await markAllRead();
      await loadNotifications();
    } catch (err) {
      console.error('[notifications] markAllRead failed:', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    // Marcar como leída en backend
    if (!notif.read_at) {
      try {
        const { markRead } = await import('./api/notifications.js');
        await markRead(notif.id);
        await loadNotifications();
      } catch (err) { /* ignore */ }
    }
    // Si tiene sector, navegar
    if (notif.sector && sectors[notif.sector]) {
      setActiveSector(notif.sector);
      setIsNotificationsOpen(false);
      setExpandedSector(null);
    }
  };

  // MOTOR DE ANIMACIÓN: 0.83 Segundos (830ms)
  const handleModuleClick = (index, modName) => {
    if (moduleAnimation.index === index) return;

    setExpandedPrefIndex(null);
    setExpandedReqIndex(null);
    setExpandedTalentIndex(null);
    setExpandedAttIndex(null);
    setExpandedSeoIndex(null);
    setExpandedWebIndex(null);
    
    // Fase 1: Extender a la derecha
    setModuleAnimation({ index, phase: 'expanding-right' });
    
    // Fase 2: Desplegar hacia abajo (después de 0.83s)
    setTimeout(() => {
      setModuleAnimation({ index, phase: 'expanding-down' });
      
      // Fase 3: Mostrar contenido progresivo (después de otros 0.83s)
      setTimeout(() => {
        setModuleAnimation({ index, phase: 'content-visible' });
      }, 830);
    }, 830);
  };

  const handleCloseModule = () => {
    // Reversión de la animación
    setModuleAnimation({ index: moduleAnimation.index, phase: 'expanding-right' });
    setTimeout(() => {
      setModuleAnimation({ index: null, phase: 'idle' });
    }, 830);
  };

  // ═══════════════════════════════════════════════════════════════
  //  ASISTENTE IA — MOTOR DE CONOCIMIENTO
  // ═══════════════════════════════════════════════════════════════
  const bizosAiRespond = (query) => {
    const q = query.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

    // --- CAMPAÑAS / ADS ---
    if (q.match(/campana|campaign|\bads\b|publicidad|\bmeta\b|google ads|linkedin ads|\bcpa\b|\bcpc\b|roas campana/)) {
      const activas = campaignsData.filter(c => c.status === 'Activa');
      const totalSpent = campaignsData.reduce((s, c) => s + c.spent, 0);
      const totalConv = campaignsData.reduce((s, c) => s + c.conversions, 0);
      const avgCPA = (totalSpent / totalConv).toFixed(2);
      const best = campaignsData.reduce((a, b) => a.cpa < b.cpa ? a : b);
      return `Tienes ${campaignsData.length} campañas (${activas.length} activas). Inversión total: $${(totalSpent/1000).toFixed(1)}k. Conversiones totales: ${totalConv}. CPA promedio: $${avgCPA}. La campaña más eficiente es "${best.name}" con CPA de $${best.cpa}. Recomendación: ${best.insight.split('.')[0]}.`;
    }

    // --- SEO / ORGÁNICO ---
    if (q.match(/seo|organico|keywords|palabras clave|domain authority|backlink/)) {
      const top = seoData.topKeywords.filter(k => k.position <= 3);
      return `Tráfico orgánico: ${(seoData.kpis.organicTraffic/1000).toFixed(1)}k visitas (+${seoData.kpis.trafficGrowth}%). DA: ${seoData.kpis.domainAuthority}/100. ${seoData.kpis.keywordsTop10} keywords en Top 10. ${seoData.kpis.backlinks} backlinks. ${top.length} keywords en Top 3: ${top.map(k => `"${k.keyword}" (#${k.position})`).join(', ')}. Página más visitada: ${seoData.topPages[0].page} con ${(seoData.topPages[0].visits/1000).toFixed(1)}k visitas.`;
    }

    // --- REDES SOCIALES ---
    if (q.match(/redes|social|instagram|linkedin|youtube|twitter|seguidores|engagement/)) {
      const platInfo = socialData.platforms.map(p => `${p.name}: ${(p.followers/1000).toFixed(1)}k (+${p.growth}%)`).join(' | ');
      return `Total seguidores: ${(socialData.overview.totalFollowers/1000).toFixed(1)}k. Engagement rate: ${socialData.overview.engagementRate}%. Crecimiento: +${socialData.overview.followersGrowth}%. Plataformas: ${platInfo}. Mejor contenido reciente: "${socialData.platforms[0].topContent}" en ${socialData.platforms[0].name}.`;
    }

    // --- EMAIL MARKETING ---
    if (q.match(/email|correo|newsletter|open rate|click rate|suscriptor|desuscri/)) {
      const totalUnsubs = emailData.campaigns.reduce((s, c) => s + (c.unsubs || 0), 0);
      const bestCampaign = emailData.campaigns.reduce((a, b) => (b.opens/b.sent) > (a.opens/a.sent) ? b : a);
      const bestOpenRate = ((bestCampaign.opens / bestCampaign.sent) * 100).toFixed(1);
      return `Open rate global: ${emailData.overview.openRate}%. Click rate: ${emailData.overview.clickRate}%. Lista: ${(emailData.overview.listSize/1000).toFixed(1)}k suscriptores. Deliverability: ${emailData.overview.deliverability}%. Desuscripciones recientes: ${totalUnsubs}. Mejor campaña: "${bestCampaign.name}" con ${bestOpenRate}% apertura y CTR ${bestCampaign.ctr}%.`;
    }

    // --- LEADS / FUNNEL ---
    if (q.match(/lead|funnel|embudo|mql|sql|conversion|oportunidad/)) {
      const stages = leadFunnelData.stages;
      const convRate = ((stages[stages.length-1].value / stages[0].value) * 100).toFixed(2);
      const paidSources = leadFunnelData.sources.filter(s => s.cpl > 0);
      const bestSource = paidSources.reduce((a, b) => a.cpl < b.cpl ? a : b);
      return `Funnel actual: ${stages.map(s => `${s.name}: ${s.value >= 1000 ? (s.value/1000).toFixed(0)+'k' : s.value}`).join(' → ')}. Tasa de conversión end-to-end: ${convRate}%. Velocidad de cierre: ${leadFunnelData.velocity.avgDays} días. Fuente más eficiente (pagada): ${bestSource.name} (CPL $${bestSource.cpl}).`;
    }

    // --- ROI / ATRIBUCIÓN ---
    if (q.match(/roi|atribucion|roas|cac|ltv|retorno|inversion/)) {
      const topChannel = roiAttributionData.channels.reduce((a, b) => a.roas > b.roas ? a : b);
      return `Inversión total: $${(roiAttributionData.totalInvestment/1000).toFixed(0)}k. ROAS global: ${roiAttributionData.roas}x. CAC: $${(roiAttributionData.cac/1000).toFixed(1)}k. LTV: $${(roiAttributionData.ltv/1000).toFixed(0)}k. Ratio LTV/CAC: ${roiAttributionData.ltvCacRatio}x. Canal más rentable: ${topChannel.name} con ROAS ${topChannel.roas}x.`;
    }

    // --- CONTENIDO / BRANDING ---
    if (q.match(/contenido|content|branding|blog|articulo|publicacion/)) {
      const publicados = contentData.filter(c => c.status === 'Publicado');
      const best = contentData.reduce((a, b) => b.views > a.views ? b : a);
      return `${contentData.length} piezas de contenido (${publicados.length} publicadas). Tipos: ${[...new Set(contentData.map(c => c.type))].join(', ')}. Mejor rendimiento: "${best.title}" con ${(best.views/1000).toFixed(1)}k views y ${best.leads} leads. Plataformas: ${[...new Set(contentData.map(c => c.platform))].join(', ')}.`;
    }

    // --- SERVIDORES / CLOUD ---
    if (q.match(/servidor|server|cloud|cpu|ram|ec2|rds|staging|produccion/)) {
      const alerts = serversData.filter(s => s.alerts && s.alerts.length > 0);
      const totalCost = serversData.reduce((s, sv) => s + sv.cost, 0);
      return `${serversData.length} servidores activos. Costo total: $${totalCost}/mes. ${alerts.length > 0 ? `Alertas activas en: ${alerts.map(a => a.name).join(', ')}.` : 'Sin alertas críticas.'} ${serversData.map(s => `${s.name}: CPU ${s.cpu || 'N/A'}%, RAM ${s.memory || 'N/A'}% (${s.status})`).join('. ')}.`;
    }

    // --- DEPLOYMENTS ---
    if (q.match(/deploy|despliegue|ci\/cd|pipeline|rollback|version/)) {
      const exitosos = deploymentsData.filter(d => d.status === 'Exitoso');
      const rollbacks = deploymentsData.filter(d => d.status === 'Rollback');
      const latest = deploymentsData[0];
      return `${deploymentsData.length} deploys recientes. ${exitosos.length} exitosos, ${rollbacks.length} con rollback. Último: ${latest.app} v${latest.version} → ${latest.env} (${latest.status}) el ${latest.date}. Tests: ${latest.tests}. Duración: ${latest.duration}.`;
    }

    // --- SEGURIDAD ---
    if (q.match(/seguridad|security|ssl|vulnerabilidad|firewall|ataque|waf|ddos|certificado/)) {
      return `Security Score: ${securityData.score}/100. Vulnerabilidades: ${securityData.vulnerabilities.critical} críticas, ${securityData.vulnerabilities.high} altas, ${securityData.vulnerabilities.medium} medias, ${securityData.vulnerabilities.low} bajas. ${securityData.sslCerts.length} certificados SSL activos. ${securityData.blockedAttacks30d.toLocaleString()} ataques bloqueados (30d). WAF: ${securityData.firewallRules} reglas activas. Compliance: ${securityData.compliance.map(c => `${c.name} ${c.progress}%`).join(', ')}.`;
    }

    // --- MONITOREO / UPTIME ---
    if (q.match(/monitoreo|uptime|latencia|incidente|error rate|disponibilidad/)) {
      return `Uptime global: ${monitoringData.uptime.global}%. App: ${monitoringData.uptime.app}%, API: ${monitoringData.uptime.api}%, Blog: ${monitoringData.uptime.blog}%. Latencia P50: ${monitoringData.responseTime.p50}ms, P95: ${monitoringData.responseTime.p95}ms, P99: ${monitoringData.responseTime.p99}ms. Error rate: ${monitoringData.errorRate}%. ${monitoringData.incidents.length} incidentes en 60 días (todos resueltos).`;
    }

    // --- MODIFICACIONES IA ---
    if (q.match(/modificacion|ia auto|optimizacion automatica|ia-0|modificaciones ia/)) {
      const impl = iaModificationsData.filter(m => m.status === 'Implementado');
      return `${iaModificationsData.length} modificaciones IA (30d): ${impl.length} implementadas, ${iaModificationsData.length - impl.length} pendientes. Impacto destacado: ${iaModificationsData.map(m => `${m.id} "${m.title}" → ${m.impact}`).join(' | ')}. Confianza promedio: ${(iaModificationsData.reduce((s,m) => s + m.confidence, 0) / iaModificationsData.length).toFixed(1)}%.`;
    }

    // --- COSTOS ---
    if (q.match(/costo|gasto|presupuesto cloud|recurso|billing|facturacion/)) {
      const total = serversData.reduce((s, sv) => s + sv.cost, 0);
      const totalRequests = webAssetsData.reduce((s, a) => s + a.requests24h, 0);
      const costPerReq = (total / (totalRequests * 30)).toFixed(4);
      const breakdown = serversData.map(s => `${s.name}: $${s.cost}/mes (${s.costTrend > 0 ? '+' : ''}${s.costTrend}%)`).join(', ');
      return `Costo total infraestructura: $${total}/mes. Desglose: ${breakdown}. Costo por request estimado: $${costPerReq} (${(totalRequests/1000).toFixed(1)}k req/día).`;
    }

    // --- ACTIVOS DIGITALES ---
    if (q.match(/activo digital|sitio|web asset|portal|landing|lighthouse|rendimiento web/)) {
      const webApps = webAssetsData.filter(a => a.lighthouse.performance !== null);
      return `${webAssetsData.length} activos digitales. ${webApps.map(a => `${a.name} (${a.status}): Lighthouse ${a.lighthouse.performance}/${a.lighthouse.accessibility}/${a.lighthouse.bestPractices}/${a.lighthouse.seo}, ${a.loadTime}s carga, ${a.uptime30d}% uptime`).join('. ')}. API Gateway: latencia ${webAssetsData[2].loadTime*1000}ms, ${webAssetsData[2].uptime30d}% uptime. Mejor performance: ${webApps.reduce((a,b) => a.lighthouse.performance > b.lighthouse.performance ? a : b).name}.`;
    }

    // --- ASISTENCIAS --- (antes de talentos para evitar colisión con "equipo")
    if (q.match(/asistencia|puntualidad|falta|retardo|checkin|check-in/)) {
      const totalWorked = attendanceData.reduce((s, a) => s + a.monthly.worked, 0);
      const totalAbsences = attendanceData.reduce((s, a) => s + a.monthly.absences, 0);
      const totalLates = attendanceData.reduce((s, a) => s + a.monthly.lates, 0);
      const avgPunctuality = (attendanceData.reduce((s, a) => s + a.monthly.punctuality, 0) / attendanceData.length).toFixed(0);
      const lowPunct = attendanceData.filter(a => a.monthly.punctuality < 80);
      return `${attendanceData.length} empleados registrados. Días trabajados (mes): ${totalWorked}. Ausencias totales: ${totalAbsences}. Retardos totales: ${totalLates}. Puntualidad promedio: ${avgPunctuality}%. ${lowPunct.length > 0 ? `Alerta puntualidad baja: ${lowPunct.map(a => `${a.name} (${a.monthly.punctuality}%)`).join(', ')}.` : 'Todos por encima del umbral.'} ${attendanceData.map(a => `${a.name}: ${a.monthly.punctuality}% puntualidad, ${a.monthly.absences} faltas`).join(' | ')}.`;
    }

    // --- TALENTOS / PERSONAL ---
    if (q.match(/talento|personal|empleado|equipo|evaluacion|desempeno|rh|recursos humanos/)) {
      const avgScore = (talentData.reduce((s,t) => s + t.score, 0) / talentData.length).toFixed(0);
      const highRisk = talentData.filter(t => t.flightRisk === 'high');
      const medRisk = talentData.filter(t => t.flightRisk === 'medium');
      return `${talentData.length} perfiles de talento registrados. Score promedio: ${avgScore}/100. Riesgo de fuga: ${highRisk.length} alto, ${medRisk.length} medio. Top performer: ${talentData.reduce((a,b) => a.score > b.score ? a : b).name} (${talentData.reduce((a,b) => a.score > b.score ? a : b).score}/100). ${talentData.map(t => `${t.name}: ${t.role} — ${t.score}/100`).join(' | ')}.`;
    }

    // --- CAPACITACIÓN ---
    if (q.match(/capacitacion|training|curso|formacion|aprendizaje|lxp/)) {
      const totalCourses = trainingData.reduce((s, t) => s + t.courses.length, 0);
      const completedCourses = trainingData.reduce((s, t) => s + t.courses.filter(c => c.progress === 100).length, 0);
      const totalHours = trainingData.reduce((s, t) => s + t.totalHours, 0);
      const totalCerts = trainingData.reduce((s, t) => s + t.certifications, 0);
      return `${trainingData.length} empleados en capacitación con ${totalCourses} cursos activos. ${completedCourses} cursos completados. Horas totales: ${totalHours}h. Certificaciones: ${totalCerts}. ${trainingData.map(t => `${t.name}: "${t.learningPath}" — ${t.courses.map(c => `${c.name} ${c.progress}%`).join(', ')}`).join(' | ')}.`;
    }

    // --- QUEJAS / SOLICITUDES ---
    if (q.match(/queja|solicitud|ticket|requerimiento|incidencia rh/)) {
      const pendientes = requestsData.filter(r => r.status === 'Pendiente' || r.status === 'En Revisión');
      const resueltas = requestsData.filter(r => r.status === 'Resuelta');
      return `${requestsData.length} quejas/solicitudes registradas. ${pendientes.length} pendientes/en revisión, ${resueltas.length} resueltas. ${requestsData.map(r => `${r.id} ${r.type}: "${r.title}" — ${r.status} (${r.priority}) por ${r.employee}`).join(' | ')}.`;
    }

    // --- RESUMEN GENERAL / DASHBOARD ---
    if (q.match(/resumen|dashboard|general|overview|estado|como esta|como va|reporte/)) {
      return `Resumen ejecutivo BizOS:\n• Marketing: ROAS ${roiAttributionData.roas}x, ${campaignsData.filter(c=>c.status==='Activa').length} campañas activas, ${(socialData.overview.totalFollowers/1000).toFixed(1)}k seguidores.\n• Infraestructura: Uptime ${monitoringData.uptime.global}%, Security Score ${securityData.score}/100, $${serversData.reduce((s,sv)=>s+sv.cost,0)}/mes.\n• SEO: ${(seoData.kpis.organicTraffic/1000).toFixed(1)}k visitas orgánicas, DA ${seoData.kpis.domainAuthority}.\n• Email: ${emailData.overview.openRate}% open rate, ${(emailData.overview.listSize/1000).toFixed(1)}k suscriptores.\n• Equipo: ${talentData.length} perfiles, score promedio ${(talentData.reduce((s,t)=>s+t.score,0)/talentData.length).toFixed(0)}/100.\n• Leads: ${leadFunnelData.stages[1].value} leads activos, cierre en ${leadFunnelData.velocity.avgDays}d.`;
    }

    // --- AYUDA / CATCH-ALL ---
    if (q.match(/hola|hey|que puedes|ayuda|help|que haces|funciones/)) {
      return `Soy Asistente IA. Puedo analizar cualquier dato del portal en tiempo real. Pregúntame sobre:\n• Campañas y Ads\n• SEO y tráfico orgánico\n• Redes sociales\n• Email marketing\n• Leads y funnel\n• ROI y atribución\n• Servidores y cloud\n• Seguridad y SSL\n• Deployments\n• Monitoreo y uptime\n• Costos de infraestructura\n• Talento y equipo\n• Asistencias\n• Capacitación\n• O pide un "resumen general" del negocio.`;
    }

    return `No encontré datos específicos para "${query}". Prueba preguntando sobre: campañas, SEO, redes sociales, email, leads, ROI, servidores, seguridad, monitoreo, costos, talentos, asistencias o capacitación. También puedes pedir un "resumen general".`;
  };

  const handleAiSend = () => {
    const text = aiPrompt.trim();
    if (!text || aiTyping) return;

    const userMsg = { role: 'user', text, time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) };
    setAiMessages(prev => [...prev, userMsg]);
    setAiPrompt('');
    setAiTyping(true);

    setTimeout(() => {
      const response = bizosAiRespond(text);
      const aiMsg = { role: 'ai', text: response, time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) };
      setAiMessages(prev => [...prev, aiMsg]);
      setAiTyping(false);
    }, 800 + Math.random() * 700);
  };

  // Auto-scroll al final del chat
  useEffect(() => {
    if (aiChatEndRef.current) {
      aiChatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, aiTyping]);

  // ═══════════════════════════════════════════════════════════════
  //  MOTOR DE INGRESO DE DATOS — CONFIGURACIÓN POR MÓDULO
  // ═══════════════════════════════════════════════════════════════
  const moduleFieldConfigs = {
    // ---- GESTIÓN DE PERSONAL ----
    'Gestión de Talentos': {
      title: 'Perfil de Talento',
      fields: [
        { key: 'name', label: 'Nombre completo', type: 'text', required: true },
        { key: 'role', label: 'Puesto', type: 'text', required: true },
        { key: 'department', label: 'Departamento', type: 'select', options: ['Operaciones','Finanzas','Recursos Humanos','Tecnología','Ventas','Marketing'], required: true },
        { key: 'score', label: 'Score de desempeño', type: 'range', min: 0, max: 100, required: true },
        { key: 'flightRisk', label: 'Riesgo de fuga', type: 'select', options: ['low','medium','high'], required: true },
        { key: 'tenure', label: 'Antigüedad', type: 'text', placeholder: 'Ej: 2 años 3 meses' },
        { key: 'profile', label: 'Perfil / Estilo', type: 'text', placeholder: 'Ej: Analítico / Metódico' },
        { key: 'recommendations', label: 'Recomendaciones', type: 'textarea' },
      ]
    },
    'Asistencias': {
      title: 'Registro de Asistencia',
      fields: [
        { key: 'employeeIndex', label: 'Empleado', type: 'select', options: [], dynamicOptions: 'attendance', required: true },
        { key: 'day', label: 'Día', type: 'select', options: ['Lun','Mar','Mié','Jue','Vie'], required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['ontime','late','absent','vacation'], required: true },
        { key: 'checkIn', label: 'Hora entrada', type: 'text', placeholder: '08:00' },
        { key: 'checkOut', label: 'Hora salida', type: 'text', placeholder: '17:00' },
        { key: 'location', label: 'Ubicación', type: 'select', options: ['Oficina','Remoto'] },
      ]
    },
    'Preferencias': {
      title: 'Preferencias del Empleado',
      fields: [
        { key: 'employeeIndex', label: 'Empleado', type: 'select', options: [], dynamicOptions: 'preferences', required: true },
        { key: 'engagementScore', label: 'Engagement Score', type: 'range', min: 0, max: 100 },
        { key: 'eNPS', label: 'eNPS (1-10)', type: 'range', min: 1, max: 10 },
        { key: 'workStyle', label: 'Estilo de trabajo', type: 'select', options: ['Asincrónico','Sincrónico','Mixto'] },
        { key: 'growthInterest', label: 'Interés de crecimiento', type: 'text', placeholder: 'Ej: Data Science, AI' },
      ]
    },
    'Quejas y Solicitudes': {
      title: 'Nueva Queja / Solicitud',
      fields: [
        { key: 'type', label: 'Tipo', type: 'select', options: ['Queja','Solicitud'], required: true },
        { key: 'employee', label: 'Empleado', type: 'text', required: true },
        { key: 'role', label: 'Puesto del empleado', type: 'text' },
        { key: 'title', label: 'Título', type: 'text', required: true },
        { key: 'description', label: 'Descripción', type: 'textarea', required: true },
        { key: 'priority', label: 'Prioridad', type: 'select', options: ['Alta','Media','Baja'], required: true },
        { key: 'category', label: 'Categoría', type: 'select', options: ['Infraestructura','Tecnología','Accesos / TI','Compensaciones','Clima Laboral','Permisos','Otro'] },
        { key: 'status', label: 'Estado', type: 'select', options: ['Pendiente','En Revisión','Resuelta'] },
        { key: 'assignedTo', label: 'Asignado a', type: 'text', placeholder: 'Ej: Facilities, RH, TI' },
      ]
    },
    'Capacitación': {
      title: 'Nuevo Programa de Capacitación',
      fields: [
        { key: 'employeeIndex', label: 'Empleado', type: 'select', options: [], dynamicOptions: 'training', required: true },
        { key: 'courseName', label: 'Nombre del curso', type: 'text', required: true },
        { key: 'type', label: 'Tipo', type: 'select', options: ['Técnico','Liderazgo','Soft Skill','Metodología','Marketing','Ventas','Analítica'], required: true },
        { key: 'totalHours', label: 'Horas totales', type: 'number', min: 1, max: 200 },
        { key: 'progress', label: 'Progreso (%)', type: 'range', min: 0, max: 100 },
        { key: 'status', label: 'Estado', type: 'select', options: ['En tiempo','Atrasado','Completado','Sin iniciar','Recién iniciado'] },
      ]
    },
    // ---- CONTABILIDAD ----
    'Resumen Ejecutivo': {
      title: 'Datos del Resumen Ejecutivo',
      fields: [
        { key: 'ingresos', label: 'Ingresos Totales', type: 'text', placeholder: '$14.2M' },
        { key: 'margenEbitda', label: 'Margen EBITDA (%)', type: 'number', min: 0, max: 100 },
        { key: 'flujoCaja', label: 'Flujo de Caja Libre', type: 'text', placeholder: '$3.1M' },
        { key: 'dso', label: 'Días de Cobro (DSO)', type: 'number', min: 0, max: 365 },
      ]
    },
    'Estado de Resultados (P&L)': {
      title: 'Estado de Resultados',
      fields: [
        { key: 'periodo', label: 'Período', type: 'select', options: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'], required: true },
        { key: 'ingresosNetos', label: 'Ingresos Netos', type: 'text', placeholder: '$0.00', required: true },
        { key: 'cogs', label: 'Costo de Ventas (COGS)', type: 'text', placeholder: '$0.00' },
        { key: 'gastosOp', label: 'Gastos Operativos', type: 'text', placeholder: '$0.00' },
        { key: 'utilidadNeta', label: 'Utilidad Neta', type: 'text', placeholder: '$0.00' },
      ]
    },
    'Balance General': {
      title: 'Balance General',
      fields: [
        { key: 'activosCirculantes', label: 'Activos Circulantes', type: 'text', placeholder: '$0.00' },
        { key: 'activosFijos', label: 'Activos Fijos', type: 'text', placeholder: '$0.00' },
        { key: 'pasivosCP', label: 'Pasivos Corto Plazo', type: 'text', placeholder: '$0.00' },
        { key: 'pasivosLP', label: 'Pasivos Largo Plazo', type: 'text', placeholder: '$0.00' },
        { key: 'capital', label: 'Capital Contable', type: 'text', placeholder: '$0.00' },
      ]
    },
    'Flujo de Caja': {
      title: 'Registro de Flujo de Caja',
      fields: [
        { key: 'periodo', label: 'Período', type: 'text', placeholder: 'Ej: Mayo 2026', required: true },
        { key: 'entradasOp', label: 'Entradas Operativas', type: 'text', placeholder: '$0.00' },
        { key: 'salidasOp', label: 'Salidas Operativas', type: 'text', placeholder: '$0.00' },
        { key: 'flujoInversion', label: 'Flujo de Inversión', type: 'text', placeholder: '$0.00' },
        { key: 'flujoFinanciero', label: 'Flujo Financiero', type: 'text', placeholder: '$0.00' },
      ]
    },
    'Análisis de Variaciones': {
      title: 'Registro de Variación',
      fields: [
        { key: 'categoria', label: 'Categoría', type: 'text', required: true, placeholder: 'Ej: Marketing, Nómina' },
        { key: 'presupuestado', label: 'Presupuestado', type: 'text', placeholder: '$0.00', required: true },
        { key: 'real', label: 'Real', type: 'text', placeholder: '$0.00', required: true },
        { key: 'periodo', label: 'Período', type: 'text', placeholder: 'Ej: Q2 2026' },
        { key: 'nota', label: 'Nota explicativa', type: 'textarea' },
      ]
    },
    'Indicadores Financieros': {
      title: 'Indicadores Financieros',
      fields: [
        { key: 'roe', label: 'ROE (%)', type: 'number', min: -100, max: 200 },
        { key: 'roa', label: 'ROA (%)', type: 'number', min: -100, max: 200 },
        { key: 'liquidez', label: 'Ratio de Liquidez', type: 'number', min: 0, max: 50, step: 0.01 },
        { key: 'apalancamiento', label: 'Apalancamiento', type: 'number', min: 0, max: 50, step: 0.01 },
        { key: 'margenNeto', label: 'Margen Neto (%)', type: 'number', min: -100, max: 100 },
      ]
    },
    'Cartera y CxC': {
      title: 'Cuenta por Cobrar',
      fields: [
        { key: 'cliente', label: 'Cliente', type: 'text', required: true },
        { key: 'monto', label: 'Monto', type: 'text', placeholder: '$0.00', required: true },
        { key: 'fechaVencimiento', label: 'Fecha de vencimiento', type: 'date', required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Vigente','Vencida','Incobrable','Pagada'], required: true },
        { key: 'diasVencida', label: 'Días vencida', type: 'number', min: 0 },
      ]
    },
    'Deuda y Capital': {
      title: 'Registro de Deuda',
      fields: [
        { key: 'acreedor', label: 'Acreedor / Institución', type: 'text', required: true },
        { key: 'monto', label: 'Monto', type: 'text', placeholder: '$0.00', required: true },
        { key: 'tasaInteres', label: 'Tasa de interés (%)', type: 'number', min: 0, max: 100, step: 0.01 },
        { key: 'fechaVencimiento', label: 'Vencimiento', type: 'date' },
        { key: 'status', label: 'Estado', type: 'select', options: ['Vigente','Próximo a vencer','Pagada','En mora'] },
      ]
    },
    'Proyecciones y Forecast': {
      title: 'Proyección Financiera',
      fields: [
        { key: 'mes', label: 'Mes', type: 'select', options: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'], required: true },
        { key: 'ingresosProyectados', label: 'Ingresos Proyectados', type: 'text', placeholder: '$0.00' },
        { key: 'gastosProyectados', label: 'Gastos Proyectados', type: 'text', placeholder: '$0.00' },
        { key: 'escenario', label: 'Escenario', type: 'select', options: ['Base','Optimista','Pesimista'] },
        { key: 'supuestos', label: 'Supuestos clave', type: 'textarea' },
      ]
    },
    'Notas de Gestión': {
      title: 'Nota de Gestión',
      fields: [
        { key: 'titulo', label: 'Título', type: 'text', required: true },
        { key: 'contenido', label: 'Contenido', type: 'textarea', required: true },
        { key: 'categoria', label: 'Categoría', type: 'select', options: ['Fiscal','Auditoría','Regulatorio','Estratégico','Operativo'] },
        { key: 'fecha', label: 'Fecha', type: 'date' },
      ]
    },
    // ---- MARKETING ----
    'Dashboard de Campañas': {
      title: 'Nueva Campaña',
      fields: [
        { key: 'name', label: 'Nombre de campaña', type: 'text', required: true },
        { key: 'platform', label: 'Plataforma', type: 'select', options: ['Meta Ads','Google Ads','LinkedIn Ads','Meta + Google','TikTok Ads','YouTube Ads'], required: true },
        { key: 'type', label: 'Tipo', type: 'select', options: ['Awareness','Conversión','Branding','Lead Gen','Retargeting'], required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Activa','Pausada','Finalizada','Borrador'], required: true },
        { key: 'budget', label: 'Presupuesto', type: 'number', min: 0, required: true },
        { key: 'startDate', label: 'Fecha inicio', type: 'text', placeholder: '01 Ene 2026' },
        { key: 'endDate', label: 'Fecha fin', type: 'text', placeholder: '30 Jun 2026' },
        { key: 'audience', label: 'Audiencia', type: 'text', placeholder: 'Ej: Decision Makers 30-55, MX' },
        { key: 'creative', label: 'Creativos', type: 'text', placeholder: 'Ej: Video 30s + Carrusel' },
      ]
    },
    'Performance Ads': {
      title: 'Actualizar Métricas de Campaña',
      fields: [
        { key: 'campaignIndex', label: 'Campaña', type: 'select', options: [], dynamicOptions: 'campaigns', required: true },
        { key: 'impressions', label: 'Impresiones', type: 'number', min: 0 },
        { key: 'clicks', label: 'Clicks', type: 'number', min: 0 },
        { key: 'conversions', label: 'Conversiones', type: 'number', min: 0 },
        { key: 'spent', label: 'Gasto ($)', type: 'number', min: 0 },
        { key: 'ctr', label: 'CTR (%)', type: 'number', min: 0, max: 100, step: 0.01 },
      ]
    },
    'SEO & Orgánico': {
      title: 'Agregar Keyword',
      fields: [
        { key: 'keyword', label: 'Keyword', type: 'text', required: true },
        { key: 'position', label: 'Posición', type: 'number', min: 1, max: 100, required: true },
        { key: 'volume', label: 'Volumen mensual', type: 'number', min: 0 },
        { key: 'difficulty', label: 'Dificultad', type: 'select', options: ['Baja','Media','Alta'] },
        { key: 'intent', label: 'Intención', type: 'select', options: ['Informacional','Transaccional','Navegacional','Comercial'] },
        { key: 'cpc', label: 'CPC ($)', type: 'number', min: 0, step: 0.01 },
        { key: 'landingPage', label: 'Landing Page', type: 'text', placeholder: '/pagina' },
      ]
    },
    'Redes Sociales': {
      title: 'Actualizar Red Social',
      fields: [
        { key: 'platformIndex', label: 'Plataforma', type: 'select', options: [], dynamicOptions: 'social', required: true },
        { key: 'followers', label: 'Seguidores', type: 'number', min: 0 },
        { key: 'growth', label: 'Crecimiento (%)', type: 'number', min: -100, max: 1000, step: 0.1 },
        { key: 'engagement', label: 'Engagement (%)', type: 'number', min: 0, max: 100, step: 0.1 },
        { key: 'posts', label: 'Posts (mes)', type: 'number', min: 0 },
        { key: 'topContent', label: 'Mejor contenido', type: 'text' },
        { key: 'bestTime', label: 'Mejor horario', type: 'text', placeholder: 'Ej: Mar 10:00 AM' },
      ]
    },
    'Email Marketing': {
      title: 'Nueva Campaña de Email',
      fields: [
        { key: 'name', label: 'Nombre de campaña', type: 'text', required: true },
        { key: 'sent', label: 'Enviados', type: 'number', min: 0, required: true },
        { key: 'opens', label: 'Aperturas', type: 'number', min: 0 },
        { key: 'clicks', label: 'Clicks', type: 'number', min: 0 },
        { key: 'conversions', label: 'Conversiones', type: 'number', min: 0 },
        { key: 'unsubs', label: 'Desuscripciones', type: 'number', min: 0 },
        { key: 'status', label: 'Estado', type: 'select', options: ['Enviado','Borrador','Programado','Automatizado'] },
        { key: 'date', label: 'Fecha', type: 'text', placeholder: '01 May 2026' },
      ]
    },
    'Generación de Leads': {
      title: 'Actualizar Funnel',
      fields: [
        { key: 'stageIndex', label: 'Etapa del funnel', type: 'select', options: [], dynamicOptions: 'funnel', required: true },
        { key: 'value', label: 'Nuevo valor', type: 'number', min: 0, required: true },
        { key: 'source', label: 'Fuente (opcional)', type: 'text', placeholder: 'Ej: Google Ads, Orgánico' },
        { key: 'cpl', label: 'CPL ($)', type: 'number', min: 0, step: 0.01 },
      ]
    },
    'Content & Branding': {
      title: 'Nueva Pieza de Contenido',
      fields: [
        { key: 'title', label: 'Título', type: 'text', required: true },
        { key: 'type', label: 'Tipo', type: 'select', options: ['Blog Post','Video','Case Study','Whitepaper','Infografía','Webinar','Podcast','Guía','eBook'], required: true },
        { key: 'platform', label: 'Plataforma', type: 'text', placeholder: 'Ej: Web Blog + LinkedIn', required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Publicado','En producción','Borrador','Programado','Archivado'], required: true },
        { key: 'views', label: 'Views', type: 'number', min: 0 },
        { key: 'leads', label: 'Leads generados', type: 'number', min: 0 },
        { key: 'author', label: 'Autor', type: 'text' },
      ]
    },
    'ROI & Atribución': {
      title: 'Canal de Atribución',
      fields: [
        { key: 'name', label: 'Canal', type: 'text', required: true },
        { key: 'investment', label: 'Inversión ($)', type: 'number', min: 0, required: true },
        { key: 'revenue', label: 'Ingresos generados ($)', type: 'number', min: 0, required: true },
        { key: 'contribution', label: 'Contribución (%)', type: 'number', min: 0, max: 100 },
      ]
    },
    // ---- INFRAESTRUCTURA WEB ----
    'Activos Digitales': {
      title: 'Activo Digital',
      fields: [
        { key: 'name', label: 'Nombre', type: 'text', required: true },
        { key: 'url', label: 'URL', type: 'text', placeholder: 'https://...' },
        { key: 'status', label: 'Estado', type: 'select', options: ['Producción','Staging','Desarrollo','Mantenimiento'], required: true },
        { key: 'tech', label: 'Tech Stack', type: 'text', placeholder: 'Ej: React, Node.js, PostgreSQL' },
        { key: 'loadTime', label: 'Load Time (s)', type: 'number', min: 0, max: 30, step: 0.1 },
        { key: 'lighthousePerf', label: 'Lighthouse Performance', type: 'range', min: 0, max: 100 },
        { key: 'lighthouseA11y', label: 'Lighthouse Accessibility', type: 'range', min: 0, max: 100 },
        { key: 'lighthouseBP', label: 'Lighthouse Best Practices', type: 'range', min: 0, max: 100 },
        { key: 'lighthouseSEO', label: 'Lighthouse SEO', type: 'range', min: 0, max: 100 },
      ]
    },
    'Servidores & Cloud': {
      title: 'Servidor',
      fields: [
        { key: 'name', label: 'Nombre', type: 'text', required: true, placeholder: 'Ej: PROD-APP-02' },
        { key: 'provider', label: 'Proveedor', type: 'select', options: ['AWS EC2','AWS RDS','Cloudflare','DigitalOcean','GCP','Azure','Linode'], required: true },
        { key: 'region', label: 'Región', type: 'text', placeholder: 'Ej: us-east-1' },
        { key: 'type', label: 'Tipo instancia', type: 'text', placeholder: 'Ej: c6g.xlarge' },
        { key: 'cpu', label: 'CPU (%)', type: 'range', min: 0, max: 100 },
        { key: 'memory', label: 'RAM (%)', type: 'range', min: 0, max: 100 },
        { key: 'disk', label: 'Disco (%)', type: 'range', min: 0, max: 100 },
        { key: 'cost', label: 'Costo mensual ($)', type: 'number', min: 0, required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Healthy','Warning','Critical','Maintenance'] },
      ]
    },
    'Deployments & CI/CD': {
      title: 'Registrar Deployment',
      fields: [
        { key: 'app', label: 'Aplicación', type: 'text', required: true },
        { key: 'version', label: 'Versión', type: 'text', required: true, placeholder: 'Ej: v2.5.0' },
        { key: 'env', label: 'Entorno', type: 'select', options: ['Producción','Staging','Development'], required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Exitoso','Rollback','En progreso','Fallido'], required: true },
        { key: 'duration', label: 'Duración', type: 'text', placeholder: 'Ej: 3m 24s' },
        { key: 'commits', label: 'Commits', type: 'number', min: 0 },
        { key: 'tests', label: 'Tests', type: 'text', placeholder: 'Ej: 142/142 passed' },
        { key: 'author', label: 'Autor', type: 'text', placeholder: 'Ej: CI/CD' },
      ]
    },
    'Seguridad & SSL': {
      title: 'Registro de Seguridad',
      fields: [
        { key: 'tipoRegistro', label: 'Tipo de registro', type: 'select', options: ['Amenaza bloqueada','Certificado SSL','Compliance update','Vulnerabilidad'], required: true },
        { key: 'titulo', label: 'Título / Descripción', type: 'text', required: true },
        { key: 'severity', label: 'Severidad', type: 'select', options: ['Crítica','Alta','Media','Baja','Info'] },
        { key: 'origin', label: 'Origen', type: 'text', placeholder: 'Ej: Eastern Europe, Asia' },
        { key: 'status', label: 'Estado', type: 'select', options: ['Bloqueada','Detectada','Mitigada','Pendiente','Resuelta'] },
        { key: 'date', label: 'Fecha', type: 'text', placeholder: '01 May 2026' },
      ]
    },
    'Monitoreo & Uptime': {
      title: 'Registrar Incidente',
      fields: [
        { key: 'severity', label: 'Severidad', type: 'select', options: ['P1','P2','P3','P4'], required: true },
        { key: 'title', label: 'Título', type: 'text', required: true },
        { key: 'service', label: 'Servicio afectado', type: 'text', placeholder: 'Ej: PROD-DB-01' },
        { key: 'cause', label: 'Causa raíz', type: 'textarea', required: true },
        { key: 'action', label: 'Acción tomada', type: 'text' },
        { key: 'duration', label: 'Tiempo de resolución', type: 'text', placeholder: 'Ej: 12 min' },
        { key: 'date', label: 'Fecha', type: 'text', placeholder: '01 May 2026' },
      ]
    },
    'Modificaciones IA': {
      title: 'Modificación Autónoma IA',
      fields: [
        { key: 'title', label: 'Título', type: 'text', required: true },
        { key: 'module', label: 'Módulo afectado', type: 'text', required: true, placeholder: 'Ej: API Gateway — Redis' },
        { key: 'type', label: 'Tipo', type: 'select', options: ['Performance','Cleanup','Accessibility','Security','SEO','UX'], required: true },
        { key: 'status', label: 'Estado', type: 'select', options: ['Implementado','Pendiente aprobación','Rechazado','En análisis'], required: true },
        { key: 'confidence', label: 'Confianza (%)', type: 'range', min: 0, max: 100 },
        { key: 'description', label: 'Descripción', type: 'textarea' },
        { key: 'before', label: 'Antes (métrica)', type: 'text', placeholder: 'Ej: 980ms avg' },
        { key: 'after', label: 'Después (métrica)', type: 'text', placeholder: 'Ej: 340ms avg' },
        { key: 'impact', label: 'Impacto', type: 'text', placeholder: 'Ej: Latencia -65%' },
      ]
    },
    'Costos & Recursos': {
      title: 'Actualizar Costo',
      fields: [
        { key: 'serverIndex', label: 'Servidor', type: 'select', options: [], dynamicOptions: 'servers', required: true },
        { key: 'newCost', label: 'Nuevo costo mensual ($)', type: 'number', min: 0, required: true },
        { key: 'costTrend', label: 'Tendencia (%)', type: 'number', min: -100, max: 100 },
        { key: 'notes', label: 'Notas', type: 'textarea', placeholder: 'Motivo del cambio...' },
      ]
    },
    // ---- KPI EDIT CONFIGS ----
    'KPI: Dashboard Global': {
      title: 'KPIs Dashboard Global', isKPI: true,
      fields: [
        { key: 'capitalRecuperado', label: 'Capital Recuperado (Global)', type: 'text' },
        { key: 'saludOperativa', label: 'Salud Operativa (%)', type: 'range', min: 0, max: 100 },
      ]
    },
    'KPI: Talentos': {
      title: 'KPIs Gestión de Talentos', isKPI: true,
      fields: [
        { key: 'gpColaboradores', label: 'Colaboradores Activos', type: 'number', min: 0 },
        { key: 'gpDesempeno', label: 'Desempeño Promedio (%)', type: 'number', min: 0, max: 100 },
        { key: 'gpRiesgoFuga', label: 'Riesgo de Fuga', type: 'number', min: 0 },
        { key: 'gpBrechasSkills', label: 'Brechas de Skills', type: 'number', min: 0 },
      ]
    },
    'KPI: Asistencias': {
      title: 'KPIs de Asistencia', isKPI: true,
      fields: [
        { key: 'gpTasaAsistencia', label: 'Tasa de Asistencia', type: 'text' },
        { key: 'gpPuntualidad', label: 'Puntualidad Promedio', type: 'text' },
        { key: 'gpHorasExtra', label: 'Horas Extra Mes', type: 'text' },
        { key: 'gpIncidencias', label: 'Incidencias Activas', type: 'text' },
      ]
    },
    'KPI: Preferencias': {
      title: 'KPIs de Preferencias', isKPI: true,
      fields: [
        { key: 'gpEnps', label: 'eNPS Organizacional', type: 'text' },
        { key: 'gpEngagement', label: 'Engagement Promedio', type: 'text' },
        { key: 'gpSatisfaccion', label: 'Satisfacción Laboral', type: 'text' },
        { key: 'gpUltimaEncuesta', label: 'Última Encuesta Pulso', type: 'text' },
      ]
    },
    'KPI: Resumen Ejecutivo': {
      title: 'KPIs Resumen Ejecutivo', isKPI: true,
      fields: [
        { key: 'ctIngresos', label: 'Ingresos Totales', type: 'text' },
        { key: 'ctMargenEbitda', label: 'Margen EBITDA (%)', type: 'text' },
        { key: 'ctFlujoCaja', label: 'Flujo de Caja Libre', type: 'text' },
        { key: 'ctDso', label: 'Días de Cobro (DSO)', type: 'text' },
      ]
    },
    'KPI: P&L': {
      title: 'Estado de Resultados (P&L)', isKPI: true,
      fields: [
        { key: 'ctIngresosOp', label: 'Ingresos Operativos', type: 'text' },
        { key: 'ctCogs', label: 'Costo de Ventas (COGS)', type: 'text' },
        { key: 'ctMargenBruto', label: 'Margen Bruto', type: 'text' },
        { key: 'ctOpex', label: 'Gastos Operativos (OPEX)', type: 'text' },
        { key: 'ctEbitda', label: 'EBITDA', type: 'text' },
        { key: 'ctUtilidadNeta', label: 'Utilidad Neta', type: 'text' },
      ]
    },
    'KPI: Balance General': {
      title: 'KPIs Balance General', isKPI: true,
      fields: [
        { key: 'ctActivos', label: 'Total Activos', type: 'text' },
        { key: 'ctPasivos', label: 'Pasivo Total', type: 'text' },
        { key: 'ctPatrimonio', label: 'Patrimonio Neto', type: 'text' },
        { key: 'ctCapitalTrabajo', label: 'Capital de Trabajo', type: 'text' },
      ]
    },
    'KPI: Flujo de Caja': {
      title: 'KPIs Flujo de Caja', isKPI: true,
      fields: [
        { key: 'ctFlujoOp', label: 'Flujo Operativo', type: 'text' },
        { key: 'ctFlujoInversion', label: 'Flujo Inversión', type: 'text' },
        { key: 'ctFlujoFinanciero', label: 'Flujo Financiero', type: 'text' },
      ]
    },
    'KPI: Campañas': {
      title: 'KPIs de Campañas', isKPI: true,
      fields: [
        { key: 'mkInversion', label: 'Inversión Total', type: 'text' },
        { key: 'mkLeads', label: 'Leads Generados', type: 'text' },
        { key: 'mkCpa', label: 'CPA Promedio', type: 'text' },
        { key: 'mkRoas', label: 'ROAS Global', type: 'text' },
      ]
    },
    'KPI: Performance Ads': {
      title: 'KPIs Performance Ads', isKPI: true,
      fields: [
        { key: 'mkGastoAds', label: 'Gasto Total Ads', type: 'text' },
        { key: 'mkImpresiones', label: 'Impresiones', type: 'text' },
      ]
    },
    'KPI: Activos Web': {
      title: 'KPIs Activos Digitales', isKPI: true,
      fields: [
        { key: 'iwActivos', label: 'Activos Totales', type: 'text' },
        { key: 'iwUptime', label: 'Uptime Promedio', type: 'text' },
        { key: 'iwRequests', label: 'Requests / 24H', type: 'text' },
        { key: 'iwErrores', label: 'Errores / 24H', type: 'text' },
      ]
    },
    'KPI: Servidores': {
      title: 'KPIs Servidores & Cloud', isKPI: true,
      fields: [
        { key: 'iwServidores', label: 'Servidores', type: 'text' },
        { key: 'iwCostoMensual', label: 'Costo Mensual', type: 'text' },
        { key: 'iwCpuProm', label: 'CPU Promedio', type: 'text' },
        { key: 'iwAlertas', label: 'Alertas Activas', type: 'text' },
      ]
    },
    'KPI: Monitoreo': {
      title: 'KPIs Monitoreo & Uptime', isKPI: true,
      fields: [
        { key: 'iwUptimeGlobal', label: 'Uptime Global', type: 'text' },
        { key: 'iwLatencia', label: 'Latencia P95', type: 'text' },
        { key: 'iwErrorRate', label: 'Error Rate', type: 'text' },
        { key: 'iwIncidentes', label: 'Incidentes 60D', type: 'text' },
      ]
    },
    'KPI: Costos Cloud': {
      title: 'KPIs Costos & Recursos', isKPI: true,
      fields: [
        { key: 'iwCostoTotal', label: 'Costo Total Mes', type: 'text' },
        { key: 'iwCostoRequest', label: 'Costo por Request', type: 'text' },
        { key: 'iwTendencia', label: 'Tendencia', type: 'text' },
        { key: 'iwAhorroYtd', label: 'Ahorro YTD', type: 'text' },
      ]
    },
  };

  // Resolver opciones dinámicas para selects que dependen de data arrays
  const getDynamicOptions = (dynamicKey) => {
    switch(dynamicKey) {
      case 'attendance': return attendanceData.map((a, i) => ({ value: i, label: a.name }));
      case 'preferences': return preferencesData.map((p, i) => ({ value: i, label: p.name }));
      case 'training': return trainingData.map((t, i) => ({ value: i, label: t.name }));
      case 'campaigns': return campaignsData.map((c, i) => ({ value: i, label: c.name }));
      case 'social': return socialData.platforms.map((p, i) => ({ value: i, label: p.name }));
      case 'funnel': return leadFunnelData.stages.map((s, i) => ({ value: i, label: s.name }));
      case 'servers': return serversData.map((s, i) => ({ value: i, label: s.name }));
      default: return [];
    }
  };

  const openDataEntry = (moduleName) => {
    setFormData({});
    setFormErrors({});
    setDataEntryModal({ moduleName, mode: 'add' });
  };

  const openEditEntry = (moduleName, editIndex, existingData) => {
    setFormData(existingData);
    setFormErrors({});
    setDataEntryModal({ moduleName, mode: 'edit', editIndex });
  };

  const handleFormChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (formErrors[key]) setFormErrors(prev => { const n = {...prev}; delete n[key]; return n; });
  };

  // ─── Helpers de persistencia (fire-and-forget al backend) ──
  // No bloquean la UI: el setState local se hace de inmediato y la
  // request al backend va en paralelo. Si falla, marcamos offline.
  const persistCreate = (moduleName, data, onPersisted) => {
    if (!isLoggedIn || !currentOrg) return;
    import('./api/sync.js').then(({ pushModuleEntry }) =>
      pushModuleEntry(moduleName, data).then((res) => {
        if (res.ok) {
          setSyncStatus('synced'); setSyncError(null);
          if (onPersisted) onPersisted(res.item.__id);
        } else {
          setSyncStatus('offline');
          setSyncError(res.error?.message || 'No se pudo guardar');
        }
      })
    );
  };

  const persistUpdate = (moduleName, entryId, data) => {
    if (!isLoggedIn || !currentOrg || !entryId) return;
    import('./api/sync.js').then(({ updateModuleEntry }) =>
      updateModuleEntry(moduleName, entryId, data).then((res) => {
        if (res.ok) { setSyncStatus('synced'); setSyncError(null); }
        else {
          setSyncStatus('offline');
          setSyncError(res.error?.message || 'No se pudo actualizar');
        }
      })
    );
  };

  const handleFormSave = () => {
    const config = moduleFieldConfigs[dataEntryModal?.moduleName];
    if (!config) return;
    const errors = {};
    config.fields.forEach(f => {
      if (f.required && (formData[f.key] === undefined || formData[f.key] === '')) {
        errors[f.key] = 'Requerido';
      }
    });
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    const moduleName = dataEntryModal.moduleName;
    const isEdit = dataEntryModal.mode === 'edit';
    const editIdx = dataEntryModal.editIndex;

    if (moduleName === 'Gestión de Talentos') {
      const talentObj = {
        name: formData.name || '',
        role: formData.role || '',
        department: formData.department || '',
        profile: formData.profile || 'Sin clasificar',
        score: Number(formData.score) || 0,
        tenure: formData.tenure || 'Nuevo ingreso',
        flightRisk: formData.flightRisk || 'low',
        lastEval: isEdit ? (talentData[editIdx]?.lastEval || '') : new Date().toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }),
        nextEval: isEdit ? (talentData[editIdx]?.nextEval || 'Pendiente') : 'Pendiente',
        skills: isEdit ? (talentData[editIdx]?.skills || []) : [],
        objectives: isEdit ? (talentData[editIdx]?.objectives || []) : [
          { text: formData.objective || 'Objetivo por definir', progress: 0, status: 'Sin iniciar' }
        ],
        recommendations: formData.recommendations || 'Evaluar en próximo ciclo de revisión.'
      };
      if (isEdit) {
        const existingId = talentData[editIdx]?.__id;
        setTalentData(prev => prev.map((t, i) => i === editIdx ? { ...t, ...talentObj } : t));
        persistUpdate('Gestión de Talentos', existingId, talentObj);
      } else {
        const clientId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        setTalentData(prev => [...prev, { ...talentObj, __clientId: clientId }]);
        persistCreate('Gestión de Talentos', talentObj, (newId) => {
          setTalentData(prev => prev.map(t =>
            t.__clientId === clientId ? { ...t, __id: newId, __clientId: undefined } : t
          ));
        });
      }
    }

    else if (moduleName === 'Asistencias') {
      const employeeIdx = Number(formData.employee);
      const existing = attendanceData[employeeIdx];
      if (existing) {
        const updatedAttendance = [...attendanceData];
        const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
        const today = dayNames[new Date().getDay() - 1] || 'Lun';
        const updatedItem = {
          ...existing,
          week: [...existing.week.slice(0, -1), {
            day: today,
            status: formData.status || 'ontime',
            checkIn: formData.checkIn || '—',
            checkOut: formData.checkOut || '—',
            location: formData.location || 'Oficina',
            verified: true
          }]
        };
        updatedAttendance[employeeIdx] = updatedItem;
        setAttendanceData(updatedAttendance);
        // Persist al backend (sin __id ni __clientId)
        const { __id, __clientId, ...payload } = updatedItem;
        persistUpdate('Asistencias', __id, payload);
      }
    }

    else if (moduleName === 'Preferencias del Empleado') {
      const employeeIdx = Number(formData.employee);
      const existing = preferencesData[employeeIdx];
      if (existing) {
        const updatedPrefs = [...preferencesData];
        const updatedItem = {
          ...existing,
          feedbackPreference: formData.feedbackPref || existing.feedbackPreference,
          vacationPreference: formData.vacationPref || existing.vacationPreference,
          workEnv: formData.workEnv || existing.workEnv,
          lastPulse: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
          insight: formData.notes || existing.insight,
        };
        updatedPrefs[employeeIdx] = updatedItem;
        setPreferencesData(updatedPrefs);
        const { __id, __clientId, ...payload } = updatedItem;
        persistUpdate('Preferencias', __id, payload);
      }
    }

    else if (moduleName === 'Quejas y Solicitudes') {
      if (isEdit) {
        const existingId = requestsData[editIdx]?.__id;
        const updatedItem = (() => {
          const r = requestsData[editIdx] || {};
          return {
            ...r,
            type: formData.type || r.type,
            employee: formData.employee || r.employee,
            role: formData.role || r.role,
            title: formData.title || r.title,
            priority: formData.priority || r.priority,
            category: formData.category || r.category,
            description: formData.description || r.description,
            status: formData.status || r.status,
            assignedTo: formData.assignedTo || r.assignedTo,
            iconColor: (formData.type || r.type) === 'Queja' ? 'text-red-500' : 'text-[#007bff]',
            bgIcon: (formData.type || r.type) === 'Queja' ? 'bg-red-500/10' : 'bg-[#007bff]/10',
            borderColor: (formData.type || r.type) === 'Queja' ? 'border-red-500/20' : 'border-[#007bff]/20',
          };
        })();
        setRequestsData(prev => prev.map((r, i) => i === editIdx ? updatedItem : r));
        const { __id, __clientId, ...payload } = updatedItem;
        persistUpdate('Quejas y Solicitudes', existingId, payload);
      } else {
        const nextId = `TK-${String(requestsData.length + 1).padStart(3, '0')}`;
        const isQueja = (formData.type || 'Queja') === 'Queja';
        const newRequest = {
          id: nextId,
          type: formData.type || 'Queja',
          employee: formData.employee || '',
          role: formData.role || '',
          title: formData.title || '',
          date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
          status: 'Pendiente',
          priority: formData.priority || 'Media',
          category: formData.category || 'General',
          assignedTo: 'Sin asignar',
          description: formData.description || '',
          aiAnalysis: 'Análisis pendiente — nueva entrada registrada.',
          iconColor: isQueja ? 'text-red-500' : 'text-[#007bff]',
          bgIcon: isQueja ? 'bg-red-500/10' : 'bg-[#007bff]/10',
          borderColor: isQueja ? 'border-red-500/20' : 'border-[#007bff]/20',
        };
        const clientId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        setRequestsData(prev => [...prev, { ...newRequest, __clientId: clientId }]);
        persistCreate('Quejas y Solicitudes', newRequest, (newBackendId) => {
          setRequestsData(prev => prev.map(r =>
            r.__clientId === clientId ? { ...r, __id: newBackendId, __clientId: undefined } : r
          ));
        });
      }
    }

    else if (moduleName === 'Capacitación y Desarrollo') {
      const employeeIdx = Number(formData.employee);
      const existing = trainingData[employeeIdx];
      if (existing) {
        const updatedTraining = [...trainingData];
        const newCourse = {
          name: formData.courseName || 'Nuevo curso',
          progress: Number(formData.progress) || 0,
          status: Number(formData.progress) >= 100 ? 'Completado' : Number(formData.progress) > 0 ? 'En tiempo' : 'Sin iniciar',
          hours: Number(formData.hours) || 0,
          type: formData.courseType || 'General'
        };
        let updatedItem;
        if (isEdit) {
          updatedItem = {
            ...existing,
            courses: existing.courses.map((c, ci) => ci === (dataEntryModal.courseIndex || 0) ? newCourse : c),
          };
        } else {
          updatedItem = {
            ...existing,
            courses: [...existing.courses, newCourse],
            totalHours: existing.totalHours + (Number(formData.hours) || 0),
          };
        }
        updatedTraining[employeeIdx] = updatedItem;
        setTrainingData(updatedTraining);
        const { __id, __clientId, ...payload } = updatedItem;
        persistUpdate('Capacitación', __id, payload);
      }
    }

    else if (config.isKPI) {
      setKpiValues(prev => {
        const updated = { ...prev };
        config.fields.forEach(f => { if (formData[f.key] !== undefined && formData[f.key] !== '') updated[f.key] = f.type === 'number' || f.type === 'range' ? Number(formData[f.key]) : formData[f.key]; });
        return updated;
      });
    }

    else {
      // Generic handler for Contabilidad, Marketing, Infra Web modules
      if (isEdit) {
        setCustomEntries(prev => ({
          ...prev,
          [moduleName]: (prev[moduleName] || []).map((entry, i) => i === editIdx ? {
            ...entry,
            date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
            fields: config.fields.map(f => ({
              label: f.label,
              value: formData[f.key] || ''
            })).filter(f => f.value !== '')
          } : entry)
        }));
      } else {
        const entry = {
          id: Date.now(),
          date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
          fields: config.fields.map(f => ({
            label: f.label,
            value: formData[f.key] || ''
          })).filter(f => f.value !== '')
        };
        setCustomEntries(prev => ({
          ...prev,
          [moduleName]: [...(prev[moduleName] || []), entry]
        }));
      }
    }

    // Close modal on success
    setDataEntryModal(null);
    setFormData({});

    // ─── Auto-recalcular KPIs si se editó un módulo financiero ───
    // Si tocaste P&L, Balance, Flujo, Cartera o KPIs financieros,
    // disparamos el recálculo en background. Falla suave: si no hay
    // sesión o el backend no responde, no rompe el flujo.
    const FINANCE_TRIGGERS = new Set([
      'Estado de Resultados (P&L)',
      'Balance General',
      'Flujo de Caja',
      'Cartera y CxC',
      'KPI: Resumen Ejecutivo',
      'KPI: P&L',
      'KPI: Balance General',
      'KPI: Flujo de Caja',
    ]);
    if (FINANCE_TRIGGERS.has(moduleName) && isLoggedIn && currentOrg) {
      // Damos un tick para que setKpiValues/setCustomEntries arriba
      // ya hayan corrido antes de leerlos en collectFinanceInputs.
      setTimeout(() => { handleRecalculateFinance(); }, 0);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  //  HANDLER DE IMPORTACIÓN INTELIGENTE
  //
  //  Doble escritura: actualiza el estado local (UI inmediata) y
  //  además persiste al backend si hay sesión. Si el backend está
  //  caído, el dato vive localmente y se marca syncStatus='offline'.
  // ═══════════════════════════════════════════════════════════════
  const handleImportSave = (moduleName, data) => {
    const config = moduleFieldConfigs[moduleName];
    if (!config || !data) return;

    // Si es un KPI → actualizar kpiValues directamente
    if (config.isKPI) {
      // Construimos el payload normalizado (sólo claves del config)
      const kpiPayload = {};
      config.fields.forEach(f => {
        if (data[f.key] !== undefined && data[f.key] !== '') {
          kpiPayload[f.key] = f.type === 'number' || f.type === 'range'
            ? Number(data[f.key])
            : data[f.key];
        }
      });

      setKpiValues(prev => ({ ...prev, ...kpiPayload }));

      // Persistir al backend (no bloqueante)
      if (isLoggedIn && currentOrg && Object.keys(kpiPayload).length > 0) {
        import('./api/sync.js').then(({ pushImportedData }) =>
          pushImportedData(moduleName, kpiPayload).then((res) => {
            if (!res.ok) {
              setSyncStatus('offline');
              setSyncError(res.error?.message || 'No se pudo guardar en backend');
            } else {
              setSyncStatus('synced');
              setSyncError(null);
            }
          })
        );
      }
      return;
    }

    // Si es un módulo con datos específicos (Talentos, Quejas, etc.)
    // → crear una nueva entrada vía customEntries (la importación siempre agrega)
    const entry = {
      id: Date.now(),
      date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
      fields: config.fields.map(f => ({
        label: f.label,
        value: data[f.key] || ''
      })).filter(f => f.value !== '')
    };

    if (entry.fields.length > 0) {
      setCustomEntries(prev => ({
        ...prev,
        [moduleName]: [...(prev[moduleName] || []), entry]
      }));

      // Persistir al backend (payload normalizado: dict label→value)
      if (isLoggedIn && currentOrg) {
        const backendPayload = entry.fields.reduce((acc, f) => {
          acc[f.label] = f.value;
          return acc;
        }, { __importedAt: new Date().toISOString() });

        import('./api/sync.js').then(({ pushImportedData }) =>
          pushImportedData(moduleName, backendPayload).then((res) => {
            if (!res.ok) {
              setSyncStatus('offline');
              setSyncError(res.error?.message || 'No se pudo guardar en backend');
            } else {
              setSyncStatus('synced');
              setSyncError(null);
            }
          })
        );
      }
    }

    // ─── Auto-recalcular si se importó un módulo financiero ─────
    const FINANCE_TRIGGERS_IMP = new Set([
      'Estado de Resultados (P&L)', 'Balance General', 'Flujo de Caja', 'Cartera y CxC',
      'KPI: Resumen Ejecutivo', 'KPI: P&L', 'KPI: Balance General', 'KPI: Flujo de Caja',
    ]);
    if (FINANCE_TRIGGERS_IMP.has(moduleName) && isLoggedIn && currentOrg) {
      setTimeout(() => { handleRecalculateFinance(); }, 0);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  //  GENERADOR DE REPORTES EJECUTIVOS POR SECTOR
  // ═══════════════════════════════════════════════════════════════
  const generateReport = (sectorId) => {
    const today = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
    const hour = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

    if (sectorId === 'inicio') {
      const totalCost = serversData.reduce((s, sv) => s + sv.cost, 0);
      setReportData({
        title: 'Executive Snapshot',
        subtitle: 'Centro de Control Empresarial',
        date: today, hour,
        sections: [
          { title: 'Marketing & Growth', items: [
            { label: 'ROAS Global', value: `${roiAttributionData.roas}x` },
            { label: 'Campañas Activas', value: `${campaignsData.filter(c => c.status === 'Activa').length}` },
            { label: 'Inversión Ejecutada', value: `$${(campaignsData.reduce((s,c) => s + c.spent, 0)/1000).toFixed(1)}k` },
            { label: 'Leads Capturados', value: `${leadFunnelData.stages[1].value}` },
            { label: 'Seguidores Totales', value: `${(socialData.overview.totalFollowers/1000).toFixed(1)}k` },
            { label: 'Open Rate Email', value: `${emailData.overview.openRate}%` },
          ]},
          { title: 'Infraestructura & Ops', items: [
            { label: 'Uptime Global', value: `${monitoringData.uptime.global}%` },
            { label: 'Security Score', value: `${securityData.score}/100` },
            { label: 'Costo Mensual', value: `$${totalCost}/mes` },
            { label: 'Deploys (30d)', value: `${deploymentsData.length}` },
            { label: 'Error Rate', value: `${monitoringData.errorRate}%` },
            { label: 'Latencia P95', value: `${monitoringData.responseTime.p95}ms` },
          ]},
          { title: 'Equipo & Talento', items: [
            { label: 'Empleados', value: `${talentData.length}` },
            { label: 'Score Promedio', value: `${(talentData.reduce((s,t)=>s+t.score,0)/talentData.length).toFixed(0)}/100` },
            { label: 'Riesgo de Fuga Alto', value: `${talentData.filter(t=>t.flightRisk==='high').length}` },
            { label: 'Puntualidad Promedio', value: `${(attendanceData.reduce((s,a)=>s+a.monthly.punctuality,0)/attendanceData.length).toFixed(0)}%` },
            { label: 'Tickets Abiertos', value: `${requestsData.filter(r=>r.status!=='Resuelta').length}` },
            { label: 'Cursos Activos', value: `${trainingData.reduce((s,t)=>s+t.courses.length,0)}` },
          ]},
          { title: 'SEO & Contenido', items: [
            { label: 'Tráfico Orgánico', value: `${(seoData.kpis.organicTraffic/1000).toFixed(1)}k` },
            { label: 'Domain Authority', value: `${seoData.kpis.domainAuthority}/100` },
            { label: 'Keywords Top 10', value: `${seoData.kpis.keywordsTop10}` },
            { label: 'Contenidos Publicados', value: `${contentData.filter(c=>c.status==='Publicado').length}` },
          ]},
        ],
        insight: `Resumen ejecutivo al ${today}. ROAS global ${roiAttributionData.roas}x supera meta (5x). Uptime ${monitoringData.uptime.global}% sobre target. ${talentData.filter(t=>t.flightRisk==='high').length} alerta(s) de fuga de talento requiere(n) atención inmediata. Infraestructura estable a $${totalCost}/mes (-4.8% vs presupuesto).`
      });
    }

    else if (sectorId === 'gestion') {
      setReportData({
        title: 'Reporte de Gestión de Personal',
        subtitle: sectors.gestion.name,
        date: today, hour,
        sections: [
          { title: 'Talento & Evaluaciones', items: [
            { label: 'Total Perfiles', value: `${talentData.length}` },
            { label: 'Score Promedio', value: `${(talentData.reduce((s,t)=>s+t.score,0)/talentData.length).toFixed(0)}/100` },
            { label: 'Top Performer', value: `${talentData.reduce((a,b)=>a.score>b.score?a:b).name} (${talentData.reduce((a,b)=>a.score>b.score?a:b).score})` },
            { label: 'Riesgo Alto', value: `${talentData.filter(t=>t.flightRisk==='high').length} empleado(s)` },
            { label: 'Riesgo Medio', value: `${talentData.filter(t=>t.flightRisk==='medium').length} empleado(s)` },
          ]},
          { title: 'Asistencias (Mensual)', items: [
            { label: 'Días Trabajados', value: `${attendanceData.reduce((s,a)=>s+a.monthly.worked,0)}` },
            { label: 'Ausencias', value: `${attendanceData.reduce((s,a)=>s+a.monthly.absences,0)}` },
            { label: 'Retardos', value: `${attendanceData.reduce((s,a)=>s+a.monthly.lates,0)}` },
            { label: 'Puntualidad Promedio', value: `${(attendanceData.reduce((s,a)=>s+a.monthly.punctuality,0)/attendanceData.length).toFixed(0)}%` },
            { label: 'Alerta Puntualidad', value: `${attendanceData.filter(a=>a.monthly.punctuality<80).map(a=>a.name).join(', ') || 'Ninguna'}` },
          ]},
          { title: 'Quejas & Solicitudes', items: [
            { label: 'Total Registradas', value: `${requestsData.length}` },
            { label: 'Pendientes', value: `${requestsData.filter(r=>r.status==='Pendiente').length}` },
            { label: 'En Revisión', value: `${requestsData.filter(r=>r.status==='En Revisión').length}` },
            { label: 'Resueltas', value: `${requestsData.filter(r=>r.status==='Resuelta').length}` },
            { label: 'Prioridad Alta', value: `${requestsData.filter(r=>r.priority==='Alta').length}` },
          ]},
          { title: 'Capacitación', items: [
            { label: 'Empleados en Formación', value: `${trainingData.length}` },
            { label: 'Cursos Activos', value: `${trainingData.reduce((s,t)=>s+t.courses.length,0)}` },
            { label: 'Cursos Completados', value: `${trainingData.reduce((s,t)=>s+t.courses.filter(c=>c.progress===100).length,0)}` },
            { label: 'Horas Totales', value: `${trainingData.reduce((s,t)=>s+t.totalHours,0)}h` },
            { label: 'Certificaciones', value: `${trainingData.reduce((s,t)=>s+t.certifications,0)}` },
          ]},
        ],
        insight: `${talentData.filter(t=>t.flightRisk==='high').length} empleado(s) con riesgo alto de fuga — activar plan de retención. Puntualidad crítica en ${attendanceData.filter(a=>a.monthly.punctuality<80).map(a=>a.name).join(', ')||'ninguno'}. ${requestsData.filter(r=>r.status==='Pendiente').length} ticket(s) pendiente(s) de asignación. ${trainingData.reduce((s,t)=>s+t.courses.filter(c=>c.status==='Atrasado').length,0)} curso(s) con progreso atrasado.`
      });
    }

    else if (sectorId === 'mkt') {
      const totalSpent = campaignsData.reduce((s,c) => s+c.spent, 0);
      const totalConv = campaignsData.reduce((s,c) => s+c.conversions, 0);
      const totalUnsubs = emailData.campaigns.reduce((s,c) => s+(c.unsubs||0), 0);
      setReportData({
        title: 'Reporte de Marketing',
        subtitle: sectors.mkt.name,
        date: today, hour,
        sections: [
          { title: 'Campañas Publicitarias', items: [
            { label: 'Total Campañas', value: `${campaignsData.length}` },
            { label: 'Activas', value: `${campaignsData.filter(c=>c.status==='Activa').length}` },
            { label: 'Inversión Ejecutada', value: `$${(totalSpent/1000).toFixed(1)}k` },
            { label: 'Conversiones', value: `${totalConv}` },
            { label: 'CPA Promedio', value: `$${(totalSpent/totalConv).toFixed(2)}` },
            { label: 'Mejor CPA', value: `${campaignsData.reduce((a,b)=>a.cpa<b.cpa?a:b).name} ($${campaignsData.reduce((a,b)=>a.cpa<b.cpa?a:b).cpa})` },
          ]},
          { title: 'SEO & Tráfico Orgánico', items: [
            { label: 'Tráfico Orgánico', value: `${(seoData.kpis.organicTraffic/1000).toFixed(1)}k (+${seoData.kpis.trafficGrowth}%)` },
            { label: 'Domain Authority', value: `${seoData.kpis.domainAuthority}` },
            { label: 'Keywords Top 10', value: `${seoData.kpis.keywordsTop10}` },
            { label: 'Backlinks', value: `${seoData.kpis.backlinks}` },
            { label: 'Keyword #1', value: `"${seoData.topKeywords.find(k=>k.position===1)?.keyword || 'N/A'}"` },
          ]},
          { title: 'Redes Sociales', items: [
            { label: 'Total Seguidores', value: `${(socialData.overview.totalFollowers/1000).toFixed(1)}k` },
            { label: 'Engagement Rate', value: `${socialData.overview.engagementRate}%` },
            { label: 'Crecimiento', value: `+${socialData.overview.followersGrowth}%` },
            { label: 'Posts (mes)', value: `${socialData.overview.totalPosts}` },
          ]},
          { title: 'Email Marketing', items: [
            { label: 'Open Rate', value: `${emailData.overview.openRate}%` },
            { label: 'Click Rate', value: `${emailData.overview.clickRate}%` },
            { label: 'Lista', value: `${(emailData.overview.listSize/1000).toFixed(1)}k suscriptores` },
            { label: 'Deliverability', value: `${emailData.overview.deliverability}%` },
            { label: 'Desuscripciones', value: `${totalUnsubs}` },
          ]},
          { title: 'Leads & Funnel', items: [
            { label: 'Visitantes Web', value: `${(leadFunnelData.stages[0].value/1000).toFixed(0)}k` },
            { label: 'Leads Capturados', value: `${leadFunnelData.stages[1].value}` },
            { label: 'MQLs', value: `${leadFunnelData.stages[2].value}` },
            { label: 'Clientes Cerrados', value: `${leadFunnelData.stages[5].value}` },
            { label: 'Velocidad de Cierre', value: `${leadFunnelData.velocity.avgDays} días` },
          ]},
          { title: 'ROI & Atribución', items: [
            { label: 'ROAS Global', value: `${roiAttributionData.roas}x` },
            { label: 'CAC', value: `$${(roiAttributionData.cac/1000).toFixed(1)}k` },
            { label: 'LTV', value: `$${(roiAttributionData.ltv/1000).toFixed(0)}k` },
            { label: 'LTV/CAC', value: `${roiAttributionData.ltvCacRatio}x` },
            { label: 'Canal Top', value: `${roiAttributionData.channels.reduce((a,b)=>a.roas>b.roas?a:b).name} (${roiAttributionData.channels.reduce((a,b)=>a.roas>b.roas?a:b).roas}x)` },
          ]},
        ],
        insight: `ROAS ${roiAttributionData.roas}x supera meta (5x). ${campaignsData.filter(c=>c.status==='Activa').length} campañas activas con CPA promedio $${(totalSpent/totalConv).toFixed(0)}. Tráfico orgánico +${seoData.kpis.trafficGrowth}% con DA ${seoData.kpis.domainAuthority}. Email open rate ${emailData.overview.openRate}% supera benchmark B2B (22%). Funnel: ${leadFunnelData.stages[5].value} clientes cerrados en ciclo de ${leadFunnelData.velocity.avgDays}d.`
      });
    }

    else if (sectorId === 'web') {
      const totalCost = serversData.reduce((s,sv) => s+sv.cost, 0);
      const implMods = iaModificationsData.filter(m => m.status === 'Implementado');
      setReportData({
        title: 'Reporte de Infraestructura Web',
        subtitle: sectors.web.name,
        date: today, hour,
        sections: [
          { title: 'Activos Digitales', items: [
            { label: 'Total Activos', value: `${webAssetsData.length}` },
            { label: 'En Producción', value: `${webAssetsData.filter(a=>a.status==='Producción').length}` },
            { label: 'Mejor Lighthouse', value: `${webAssetsData.filter(a=>a.lighthouse.performance).reduce((a,b)=>a.lighthouse.performance>b.lighthouse.performance?a:b).name} (${webAssetsData.filter(a=>a.lighthouse.performance).reduce((a,b)=>a.lighthouse.performance>b.lighthouse.performance?a:b).lighthouse.performance})` },
            { label: 'Requests/día', value: `${(webAssetsData.reduce((s,a)=>s+a.requests24h,0)/1000).toFixed(1)}k` },
          ]},
          { title: 'Servidores & Cloud', items: [
            { label: 'Total Servidores', value: `${serversData.length}` },
            { label: 'Costo Mensual', value: `$${totalCost}` },
            { label: 'Con Alertas', value: `${serversData.filter(s=>s.alerts.length>0).length}` },
            ...serversData.map(s => ({ label: s.name, value: `CPU ${s.cpu||'N/A'}% | RAM ${s.memory||'N/A'}% | $${s.cost}` })),
          ]},
          { title: 'Deployments (Recientes)', items: [
            { label: 'Total Deploys', value: `${deploymentsData.length}` },
            { label: 'Exitosos', value: `${deploymentsData.filter(d=>d.status==='Exitoso').length}` },
            { label: 'Rollbacks', value: `${deploymentsData.filter(d=>d.status==='Rollback').length}` },
            { label: 'Último Deploy', value: `${deploymentsData[0].app} v${deploymentsData[0].version} (${deploymentsData[0].status})` },
            { label: 'Test Coverage', value: `${deploymentsData[0].tests}` },
          ]},
          { title: 'Seguridad', items: [
            { label: 'Security Score', value: `${securityData.score}/100` },
            { label: 'Vulns Críticas', value: `${securityData.vulnerabilities.critical}` },
            { label: 'Ataques Bloqueados', value: `${securityData.blockedAttacks30d.toLocaleString()}` },
            { label: 'Certificados SSL', value: `${securityData.sslCerts.length} activos` },
            { label: 'Compliance', value: securityData.compliance.map(c=>`${c.name} ${c.progress}%`).join(', ') },
          ]},
          { title: 'Monitoreo & Uptime', items: [
            { label: 'Uptime Global', value: `${monitoringData.uptime.global}%` },
            { label: 'Latencia P95', value: `${monitoringData.responseTime.p95}ms` },
            { label: 'Error Rate', value: `${monitoringData.errorRate}%` },
            { label: 'Incidentes (60d)', value: `${monitoringData.incidents.length}` },
          ]},
          { title: 'Modificaciones IA', items: [
            { label: 'Total Acciones', value: `${iaModificationsData.length}` },
            { label: 'Implementadas', value: `${implMods.length}` },
            { label: 'Pendientes', value: `${iaModificationsData.length - implMods.length}` },
            { label: 'Confianza Promedio', value: `${(iaModificationsData.reduce((s,m)=>s+m.confidence,0)/iaModificationsData.length).toFixed(1)}%` },
          ]},
        ],
        insight: `Uptime ${monitoringData.uptime.global}% sobre target (99.95%). Security Score ${securityData.score}/100 — ${securityData.vulnerabilities.critical} vulns críticas. Costo total $${totalCost}/mes. ${serversData.filter(s=>s.alerts.length>0).length} servidor(es) con alertas activas. ${implMods.length} optimizaciones IA implementadas en 30 días. ${deploymentsData.filter(d=>d.status==='Rollback').length} rollback(s) en periodo.`
      });
    }

    else if (sectorId === 'conta') {
      setReportData({
        title: 'Reporte de Contabilidad',
        subtitle: sectors.conta.name,
        date: today, hour,
        sections: [
          { title: 'Indicadores Financieros', items: [
            { label: 'Capital Recuperado', value: '$5,420,000 MXN' },
            { label: 'Variación vs Anterior', value: '+12%' },
            { label: 'Margen EBITDA', value: '28.5%' },
            { label: 'Salud Operativa', value: '96%' },
          ]},
          { title: 'Estado de Módulos', items: sectors.conta.modules.map(m => ({
            label: m.name, value: m.status
          }))},
        ],
        insight: `Contabilidad operando con 10 módulos activos. Capital recuperado $5.42M MXN (+12% vs mes anterior). Margen EBITDA 28.5% (+2.1% vs presupuesto). Todos los módulos de cierre contable y facturación operando con normalidad.`
      });
    }

    else if (sectorId === 'legal') {
      setReportData({
        title: 'Reporte Legal',
        subtitle: sectors.legal.name,
        date: today, hour,
        sections: [
          { title: 'Estado General', items: [
            { label: 'Salud del Sector', value: `${sectors.legal.health}%` },
            { label: 'Resumen', value: sectors.legal.summary },
          ]},
          { title: 'Módulos', items: sectors.legal.modules.map(m => ({
            label: m.name, value: m.status
          }))},
        ],
        insight: `Sector Legal con salud operativa del ${sectors.legal.health}%. ${sectors.legal.summary}. Módulos activos: ${sectors.legal.modules.map(m=>m.name).join(', ')}.`
      });
    }

    else if (sectorId === 'ia') {
      setReportData({
        title: 'Reporte de Inteligencia Artificial',
        subtitle: sectors.ia.name,
        date: today, hour,
        sections: [
          { title: 'Estado General', items: [
            { label: 'Salud del Sector', value: `${sectors.ia.health}%` },
            { label: 'Resumen', value: sectors.ia.summary },
          ]},
          { title: 'Módulos', items: sectors.ia.modules.map(m => ({
            label: m.name, value: m.status
          }))},
        ],
        insight: `Sector IA con salud operativa del ${sectors.ia.health}%. ${sectors.ia.summary}. Módulos: ${sectors.ia.modules.map(m=>m.name).join(', ')}.`
      });
    }

    setShowReport(true);
  };

  const currentSector = sectors[activeSector];
  const CurrentIcon = currentSector.icon;
  const currentBg = activeSector === 'inicio' ? currentSector.bg : currentSector.activeBg;
  const currentColor = activeSector === 'inicio' ? currentSector.color : currentSector.activeColor;

  if (!isLoggedIn) {
    return <LoginPage onLogin={({ user, org }) => {
      setCurrentUser(user);
      setCurrentOrg(org);
      setIsLoggedIn(true);
      setAiMessages([]);
      setAiPrompt('');
    }} />;
  }

  return (
    <>
      <style>
        {`
          /* Animaciones Dropdown y Buscador */
          @keyframes smoothDropdown { from { opacity: 0; transform: translateY(-8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
          .animate-smooth-dropdown { animation: smoothDropdown 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; transform-origin: top center; }

          @keyframes smoothSlideUpBottom { from { opacity: 0; transform: translateY(40px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
          .animate-smooth-slide-up-bottom { animation: smoothSlideUpBottom 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes smoothSlideDownBottom { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(40px) scale(0.95); } }
          .animate-smooth-slide-down-bottom { animation: smoothSlideDownBottom 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes staggeredPillUp { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
          .animate-staggered-pill { animation: staggeredPillUp 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes staggeredPillDown { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(20px) scale(0.95); } }
          .animate-staggered-pill-down { animation: staggeredPillDown 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes aiGlowPulse {
            0% { box-shadow: 0 0 5px rgba(0, 123, 255, 0.1), inset 0 0 5px rgba(0, 123, 255, 0.05); border-color: rgba(39, 39, 42, 1); }
            50% { box-shadow: 0 0 30px rgba(0, 123, 255, 0.6), inset 0 0 10px rgba(0, 123, 255, 0.3); border-color: rgba(0, 123, 255, 0.8); }
            100% { box-shadow: 0 0 5px rgba(0, 123, 255, 0.1), inset 0 0 5px rgba(0, 123, 255, 0.05); border-color: rgba(39, 39, 42, 1); }
          }
          .animate-ai-glow { animation: aiGlowPulse 2.5s infinite ease-in-out; }

          /* Animación progresiva para recuadros de talento */
          @keyframes fadeUpProgressive {
            from { opacity: 0; transform: translateY(15px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-progressive-box {
            opacity: 0; 
            animation: fadeUpProgressive 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          /* NUEVAS: Animaciones para Gráficas Financieras */
          @keyframes barGrowRight { from { transform: scaleX(0); } to { transform: scaleX(1); } }
          .animate-bar-grow-right { transform-origin: left; animation: barGrowRight 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          
          @keyframes barGrowLeft { from { transform: scaleX(0); } to { transform: scaleX(1); } }
          .animate-bar-grow-left { transform-origin: right; animation: barGrowLeft 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes barGrowUp { from { transform: scaleY(0); } to { transform: scaleY(1); } }
          .animate-bar-grow-up { transform-origin: bottom; animation: barGrowUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes svgDraw { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
          .animate-svg-draw { stroke-dasharray: 1000; animation: svgDraw 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        `}
      </style>
      <div className="min-h-screen bg-black text-white selection:bg-[#007bff]/30">
        
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-50 border-b border-zinc-900 bg-black/90 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setActiveSector('inicio')}>
              <div className="w-10 h-10 flex items-center justify-center -ml-1 transition-transform group-hover:scale-105">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(0,123,255,0.4)]" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="headGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#004e9a" />
                      <stop offset="100%" stopColor="#007bff" />
                    </linearGradient>
                    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0056b3" />
                      <stop offset="100%" stopColor="#3395ff" />
                    </linearGradient>
                  </defs>
                  <circle cx="45" cy="30" r="15" fill="url(#headGrad)" />
                  <path d="M 45 45 C 25 45 25 75 30 85 C 45 95 65 80 65 60 C 65 50 55 45 45 45 Z" fill="url(#bodyGrad)" />
                  <path d="M72 25 Q 78 25 78 15 Q 78 25 84 25 Q 78 25 78 35 Q 78 25 72 25 Z" fill="#ffb703" />
                </svg>
              </div>
              <span className="text-2xl tracking-tighter hidden sm:block text-white" style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400 }}>
                BIZOS<span className="text-[#007bff]">Mx</span>
              </span>
            </div>

            <div className="relative flex-1 max-w-md mx-4 lg:mx-12" ref={dropdownRef}>
              <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full flex items-center justify-between bg-zinc-900/50 border border-zinc-800 hover:border-[#007bff]/50 rounded-lg px-4 py-2 transition-all">
                <div className="flex items-center space-x-3">
                  <div className={`p-1.5 rounded-md ${currentBg} ${currentColor} transition-colors duration-300`}>
                    <CurrentIcon size={18} />
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-white">{currentSector.name}</span>
                  </div>
                </div>
                <ChevronDown size={16} className={`text-zinc-500 transition-transform duration-[850ms] ease-out ${isDropdownOpen ? 'rotate-180 text-[#007bff]' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-smooth-dropdown">
                  <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {Object.values(sectors).filter((s) => !isSectorLocked(s.id)).map((sector) => {
                      const SectorIcon = sector.icon;
                      const isActive = activeSector === sector.id;
                      return (
                        <button key={sector.id} onClick={() => { setActiveSector(sector.id); setIsDropdownOpen(false); }} className={`flex items-center p-3 rounded-lg text-left transition-all duration-200 ${isActive ? 'bg-zinc-900 border border-zinc-800' : 'hover:bg-zinc-900 border border-transparent'} ${sector.id === 'inicio' ? 'sm:col-span-2 border-b border-zinc-800/50 mb-1 pb-4' : ''}`}>
                          <div className={`p-2 rounded-md shrink-0 mr-3 transition-colors duration-200 ${isActive ? sector.activeBg || sector.bg : sector.bg} ${isActive ? sector.activeColor || sector.color : sector.color}`}>
                            <SectorIcon size={16} />
                          </div>
                          <div className="flex items-center">
                            <p className={`text-sm font-medium transition-colors duration-200 ${isActive ? 'text-white' : 'text-zinc-300'}`}>{sector.name}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="bg-black p-4 border-t border-zinc-900 flex justify-between items-center">
                    <p className="text-xs text-[#007bff] font-medium tracking-wide">Inteligencia que cierra ventas.</p>
                    <div className="flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#007bff] animate-pulse"></span>
                      <span className="text-[10px] text-zinc-400 font-mono uppercase">System Online</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3 sm:space-x-4">
              <button onClick={() => { setIsAiChatOpen(!isAiChatOpen); setIsSearchOpen(false); }} className="ai-trigger-btn hidden sm:flex items-center space-x-2 px-3 py-1.5 bg-[#007bff]/10 border border-[#007bff]/30 rounded-full hover:bg-[#007bff]/20 hover:border-[#007bff]/50 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] group shadow-[0_0_10px_rgba(0,123,255,0.1)] hover:shadow-[0_0_15px_rgba(0,123,255,0.2)]">
                <Sparkles size={16} className="text-[#007bff] group-hover:animate-pulse" />
                <span className="text-xs font-medium text-[#007bff]">Asistente IA</span>
                <div className="hidden md:flex items-center space-x-1 ml-2 px-1.5 py-0.5 bg-black rounded text-[9px] text-[#007bff]/70 border border-[#007bff]/20">
                  <Command size={10} /> <span>K</span>
                </div>
              </button>

              {/* Sync status indicator */}
              {(syncStatus === 'syncing' || syncStatus === 'synced' || syncStatus === 'offline') && (
                <div
                  className={`hidden md:flex items-center space-x-1.5 px-2 py-1 rounded-full text-[10px] font-medium border transition-colors ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : syncStatus === 'syncing'
                      ? 'bg-zinc-500/10 border-zinc-500/30 text-zinc-400'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  }`}
                  title={
                    syncStatus === 'synced'
                      ? 'Datos sincronizados con backend'
                      : syncStatus === 'syncing'
                      ? 'Sincronizando...'
                      : `Modo local — ${syncError || 'backend no disponible'}`
                  }
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                      : syncStatus === 'syncing'
                      ? 'bg-zinc-400 animate-pulse'
                      : 'bg-amber-400'
                  }`}></span>
                  <span>{syncStatus === 'synced' ? 'Conectado' : syncStatus === 'syncing' ? 'Sincronizando' : 'Solo local'}</span>
                </div>
              )}

              <button onClick={() => { setIsSearchOpen(!isSearchOpen); setIsAiChatOpen(false); }} className={`search-trigger-btn hidden sm:block p-2 transition-colors ${isSearchOpen ? 'text-[#007bff]' : 'text-zinc-400 hover:text-white'}`}>
                <Search size={18} />
              </button>

              <div className="relative" ref={notificationsRef}>
                <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="p-2 relative text-zinc-400 hover:text-white transition-colors">
                  <Bell size={18} />
                  {notificationsCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#007bff] shadow-[0_0_8px_rgba(0,123,255,0.8)] text-[9px] font-bold text-white flex items-center justify-center">
                      {notificationsCount > 9 ? '9+' : notificationsCount}
                    </span>
                  )}
                </button>
                {isNotificationsOpen && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl z-50 animate-smooth-dropdown overflow-hidden">
                    <div className="p-3 border-b border-zinc-900 flex justify-between items-center bg-black">
                      <h3 className="text-sm font-medium text-white">Centro de Alertas</h3>
                      {notificationsCount > 0 && (
                        <span className="text-[10px] font-medium text-[#007bff] bg-[#007bff]/10 px-2 py-0.5 rounded-full border border-[#007bff]/20">
                          {notificationsCount} {notificationsCount === 1 ? 'Nueva' : 'Nuevas'}
                        </span>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notificationsList.length === 0 ? (
                        <div className="p-6 text-center text-xs text-zinc-500">
                          Sin notificaciones todavía. Aquí aparecerán cuando los IA Jobs terminen.
                        </div>
                      ) : (
                        notificationsList.map((notif) => {
                          const isUnread = !notif.read_at;
                          const timeAgo = (() => {
                            const diff = Date.now() - new Date(notif.created_at).getTime();
                            const min = Math.floor(diff / 60000);
                            if (min < 1) return 'Ahora';
                            if (min < 60) return `Hace ${min} min`;
                            const h = Math.floor(min / 60);
                            if (h < 24) return `Hace ${h}h`;
                            return `Hace ${Math.floor(h / 24)}d`;
                          })();
                          return (
                            <button key={notif.id} onClick={() => handleNotificationClick(notif)} className="w-full text-left p-4 border-b border-zinc-900/50 hover:bg-zinc-900 transition-colors flex items-start space-x-3 group">
                              <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 transition-all ${isUnread ? 'bg-[#007bff] shadow-[0_0_8px_rgba(0,123,255,0.6)]' : 'bg-transparent'}`}></div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm leading-snug ${isUnread ? 'text-white font-medium' : 'text-zinc-400'}`}>{notif.title}</p>
                                {notif.body && (
                                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug truncate">{notif.body}</p>
                                )}
                                <div className="flex items-center space-x-2 mt-1.5 text-xs">
                                  <span className="text-zinc-600">{timeAgo}</span>
                                  {notif.sector && sectors[notif.sector] && (
                                    <>
                                      <span className="text-zinc-800">•</span>
                                      <span className="text-[#007bff] opacity-80 group-hover:opacity-100 transition-opacity">{sectors[notif.sector]?.name}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                    {notificationsList.length > 0 && (
                      <div className="p-2 bg-black text-center border-t border-zinc-900/80">
                        <button onClick={handleMarkAllRead} className="text-xs text-zinc-500 hover:text-white transition-colors py-1">
                          Marcar todas como leídas
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-medium hover:bg-zinc-800 cursor-pointer transition-colors text-white"
                  title={currentUser?.email || 'Usuario'}
                >
                  {(currentUser?.name || currentUser?.email || 'U')
                    .split(' ')
                    .map(s => s[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </button>

                {isUserMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-72 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl z-50 animate-smooth-dropdown overflow-hidden">
                    {/* Header del menú: info del usuario y org */}
                    <div className="p-4 border-b border-zinc-900 bg-black">
                      <div className="text-sm font-medium text-white truncate">
                        {currentUser?.name || 'Usuario'}
                      </div>
                      <div className="text-xs text-zinc-500 truncate mt-0.5">
                        {currentUser?.email || ''}
                      </div>
                      {currentOrg && (
                        <div className="mt-3 pt-3 border-t border-zinc-900 flex items-center justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] uppercase tracking-wider text-zinc-600">Organización</div>
                            <div className="text-xs text-zinc-300 truncate">{currentOrg.name}</div>
                          </div>
                          <span className="text-[9px] font-medium text-[#007bff] bg-[#007bff]/10 px-2 py-0.5 rounded-full border border-[#007bff]/20 ml-2">
                            {currentOrg.plan?.toUpperCase() || 'PRO'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="p-1">
                      <button
                        onClick={() => { setIsUserMenuOpen(false); setIsSettingsOpen(true); }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="3"/>
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                        </svg>
                        <span>Configuración</span>
                      </button>

                      <div className="h-px bg-zinc-900 my-1" />

                      <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                          <polyline points="16 17 21 12 16 7"/>
                          <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        <span>{isLoggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          {activeSector === 'inicio' ? (
            /* VISTA DE INICIO */
            <div className="animate-in fade-in duration-500">
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-light tracking-tight text-white flex items-center">Bienvenido al <span className="font-medium ml-2">Centro de Control</span></h1>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xl">Snapshot Ejecutivo. Así se encuentra el rendimiento y la salud de la empresa el día de hoy.</p>
                </div>
                <button onClick={() => generateReport('inicio')} className="px-4 py-2 bg-[#007bff] text-white rounded-lg text-sm font-medium flex items-center space-x-2 hover:bg-[#0056b3] transition-all shadow-[0_0_15px_rgba(0,123,255,0.3)]">
                  <Zap size={16} /><span>Generar Executive Snapshot</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-10">
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group/kpi">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 rounded-lg bg-[#007bff]/10 text-[#007bff]"><TrendingUp size={20} /></div>
                    <div className="flex items-center space-x-1">
                      <button onClick={() => openEditEntry('KPI: Dashboard Global', 0, { capitalRecuperado: kpiValues.capitalRecuperado, saludOperativa: kpiValues.saludOperativa })} className="p-1 rounded-md text-zinc-600 hover:text-yellow-400 hover:bg-yellow-500/10 transition-colors opacity-0 group-hover/kpi:opacity-100" title="Editar KPIs"><Pencil size={11} /></button>
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-[#007bff]/10 text-[#007bff]">+12% vs mes anterior</span>
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-zinc-400 mb-1">Capital Recuperado (Global)</h3>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-light tracking-tight text-white">{kpiValues.capitalRecuperado}</span>
                    <span className="text-sm text-zinc-500 font-medium">MXN</span>
                  </div>
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4"><div className="p-2 rounded-lg bg-zinc-800 text-white"><Activity size={20} /></div></div>
                  <h3 className="text-sm font-medium text-zinc-400 mb-1">Salud Operativa del Sistema</h3>
                  <div className="flex items-baseline space-x-2"><span className="text-3xl font-light tracking-tight text-white">{kpiValues.saludOperativa}%</span><span className="text-sm text-zinc-500">Óptimo</span></div>
                  <div className="w-full bg-black border border-zinc-800 rounded-full h-1.5 mt-4"><div className="bg-[#007bff] h-1.5 rounded-full" style={{ width: `${kpiValues.saludOperativa}%` }}></div></div>
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4"><div className="p-2 rounded-lg bg-zinc-800 text-white"><ShieldAlert size={20} /></div><span className="text-xs font-medium px-2 py-1 rounded-full bg-zinc-800 text-zinc-300">3 Alertas</span></div>
                  <h3 className="text-sm font-medium text-zinc-400 mb-1">Atención Requerida</h3>
                  <div className="flex items-baseline space-x-2"><span className="text-3xl font-light tracking-tight text-white">Legal & Gestión</span></div>
                  <p className="text-xs text-zinc-500 mt-2">Contratos pendientes y quejas de personal.</p>
                </div>
              </div>
              
              <h2 className="text-lg font-medium text-white mb-4">Estado de los Sectores</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {Object.values(sectors).filter(s => s.id !== 'inicio' && !isSectorLocked(s.id)).map((sector) => {
                  const SectorIcon = sector.icon;
                  const isExpanded = expandedSector === sector.id;
                  return (
                    <div key={sector.id} onClick={() => setExpandedSector(isExpanded ? null : sector.id)} className={`bg-zinc-900/30 border ${isExpanded ? 'border-[#007bff]/50 bg-zinc-900/60' : 'border-zinc-800'} rounded-2xl p-5 hover:bg-zinc-900 hover:border-[#007bff]/30 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer group relative overflow-hidden`}>
                      <div className={`absolute top-0 right-0 w-24 h-24 bg-[#007bff]/5 rounded-full blur-2xl -mr-8 -mt-8 transition-opacity duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isExpanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></div>
                      <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg bg-black border ${isExpanded ? 'border-[#007bff]/50 text-[#007bff]' : 'border-zinc-800 text-white'} group-hover:border-[#007bff]/50 group-hover:text-[#007bff] transition-colors duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)]`}><SectorIcon size={20} /></div>
                          <h3 className="text-base font-medium text-white">{sector.name}</h3>
                        </div>
                        <ChevronDown size={16} className={`text-zinc-600 group-hover:text-[#007bff] transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isExpanded ? 'rotate-180 text-[#007bff]' : ''}`} />
                      </div>
                      <div className="relative z-10">
                        <p className={`text-sm mb-4 transition-colors duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isExpanded ? 'text-zinc-300' : 'text-zinc-400'}`}>{sector.summary}</p>
                        <div className="flex items-center space-x-3">
                          <div className="flex-1 bg-black border border-zinc-800 rounded-full h-1.5 overflow-hidden"><div className={`h-full rounded-full bg-[#007bff] transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)]`} style={{ width: `${sector.health}%` }}></div></div>
                          <span className="text-[10px] text-zinc-500 font-mono">{sector.health}%</span>
                        </div>
                      </div>
                      <div className={`grid transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden relative z-10">
                          <div className="pt-5 mt-5 border-t border-zinc-800/50 space-y-2.5">
                            {sector.modules?.map((mod, i) => (
                              <div key={i} className="flex justify-between items-center group/mod hover:bg-zinc-800/50 p-1.5 -mx-1.5 rounded-lg transition-colors duration-300">
                                <div className="flex items-center space-x-2"><mod.icon size={14} className="text-zinc-500 group-hover/mod:text-[#007bff] transition-colors" /><span className="text-xs text-zinc-300">{mod.name}</span></div>
                                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-black border border-zinc-800 rounded text-zinc-400">{mod.status}</span>
                              </div>
                            ))}
                            <button onClick={(e) => { e.stopPropagation(); setActiveSector(sector.id); }} className="w-full mt-4 py-2 bg-[#007bff]/10 hover:bg-[#007bff]/20 border border-[#007bff]/20 text-[#007bff] text-xs font-medium rounded-lg transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center space-x-2 shadow-[0_0_10px_rgba(0,123,255,0.05)] hover:shadow-[0_0_15px_rgba(0,123,255,0.15)]"><span>Ingresar al Sector Operativo</span><ArrowRight size={12} /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* VISTA DE SECTOR ESPECÍFICO (CON MÓDULOS EXPANDIBLES) */
            <div className="animate-in fade-in duration-300">
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span onClick={() => setActiveSector('inicio')} className="text-xs text-zinc-500 uppercase tracking-widest font-semibold cursor-pointer hover:text-white transition-colors">Dashboard Global</span>
                    <span className="text-zinc-700">/</span>
                    <span className={`text-xs uppercase tracking-widest font-semibold text-[#007bff]`}>Módulo Activo</span>
                  </div>
                  <h1 className="text-3xl font-light tracking-tight text-white flex items-center">{currentSector.name}</h1>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xl">Gestionando todos los procesos y automatizaciones correspondientes a la capa de {currentSector.name.toLowerCase()} del negocio.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => setImportModal({ moduleName: null })} className="px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-all bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white"><Upload size={16} /><span>Importar</span></button>
                  <button onClick={() => generateReport(activeSector)} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-all bg-[#007bff]/10 text-[#007bff] border border-[#007bff]/20 hover:bg-[#007bff]/20`}><Activity size={16} /><span>Generar Reporte de Sector</span></button>
                </div>
              </div>

              {/* ═══════════════════════════════════════════════════════ */}
              {/* INSIGHTS PANEL — Phase B.4: alertas automáticas por sector */}
              {/* ═══════════════════════════════════════════════════════ */}
              {ANALYZED_SECTORS.includes(activeSector) && isLoggedIn && (() => {
                const data = sectorInsights[activeSector];
                const insights = data?.insights || [];
                const counts = data?.counts || { critical: 0, warning: 0, info: 0, positive: 0 };
                const SEVERITY_STYLES = {
                  critical: { dot: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-500/5', label: 'Crítico' },
                  warning:  { dot: 'bg-yellow-500', text: 'text-yellow-400', border: 'border-yellow-500/30', bg: 'bg-yellow-500/5', label: 'Atención' },
                  info:     { dot: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/5', label: 'Info' },
                  positive: { dot: 'bg-green-500', text: 'text-green-400', border: 'border-green-500/30', bg: 'bg-green-500/5', label: 'Positivo' },
                };
                const summaryParts = [];
                if (counts.critical) summaryParts.push(`${counts.critical} crítico${counts.critical > 1 ? 's' : ''}`);
                if (counts.warning) summaryParts.push(`${counts.warning} atención`);
                if (counts.positive) summaryParts.push(`${counts.positive} positivo${counts.positive > 1 ? 's' : ''}`);
                if (counts.info && !summaryParts.length) summaryParts.push(`${counts.info} info`);

                return (
                  <div className="mb-8 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                    {/* Header */}
                    <div className="px-5 py-3 border-b border-zinc-800 bg-gradient-to-r from-[#007bff]/5 to-transparent flex items-center justify-between">
                      <button onClick={() => setInsightsCollapsed(!insightsCollapsed)} className="flex items-center space-x-3 group">
                        <Sparkles size={14} className="text-[#007bff]" />
                        <span className="text-xs uppercase tracking-widest font-medium text-white group-hover:text-[#007bff] transition-colors">
                          Inteligencia · Asistente IA
                        </span>
                        {insights.length > 0 && (
                          <span className="text-[10px] text-zinc-500">
                            {summaryParts.join(' · ') || `${insights.length} insight${insights.length > 1 ? 's' : ''}`}
                          </span>
                        )}
                        {insightsLoading && <span className="text-[10px] text-zinc-500 animate-pulse">analizando...</span>}
                      </button>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={refreshInsights}
                          disabled={insightsLoading}
                          className="text-[10px] text-zinc-400 hover:text-white px-2 py-1 rounded border border-zinc-800 hover:border-[#007bff]/40 transition-colors disabled:opacity-50"
                        >
                          {insightsLoading ? '...' : 'Actualizar'}
                        </button>
                        <button
                          onClick={() => setInsightsCollapsed(!insightsCollapsed)}
                          className="text-zinc-500 hover:text-white text-xs"
                        >
                          {insightsCollapsed ? '▼' : '▲'}
                        </button>
                      </div>
                    </div>

                    {/* Body */}
                    {!insightsCollapsed && (
                      <div className="p-4">
                        {insightsError && (
                          <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-3">
                            ⚠️ {insightsError}
                          </div>
                        )}

                        {!insightsError && insights.length === 0 && !insightsLoading && (
                          <div className="text-center py-6 text-xs text-zinc-500">
                            <Sparkles size={20} className="text-zinc-700 mx-auto mb-2" />
                            <p>No hay insights todavía. Captura datos en los módulos y vuelve a actualizar.</p>
                          </div>
                        )}

                        {insights.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {insights.map((ins) => {
                              const s = SEVERITY_STYLES[ins.severity] || SEVERITY_STYLES.info;
                              return (
                                <div key={ins.id} className={`${s.bg} ${s.border} border rounded-lg p-3.5 flex items-start space-x-3`}>
                                  <div className={`w-2 h-2 rounded-full ${s.dot} mt-1.5 flex-shrink-0`} />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                      <p className={`text-[10px] uppercase tracking-wider font-medium ${s.text}`}>
                                        {s.label}
                                        {ins.module && <span className="text-zinc-600 normal-case tracking-normal ml-2">· {ins.module}</span>}
                                      </p>
                                    </div>
                                    <p className="text-sm font-medium text-white leading-tight mb-1">{ins.title}</p>
                                    <p className="text-xs text-zinc-400 leading-relaxed">{ins.message}</p>
                                    {ins.action && (
                                      <p className="text-[11px] text-zinc-300 mt-2 pt-2 border-t border-zinc-800/50">
                                        <span className="text-[#007bff] font-medium">→</span> {ins.action}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {data?.analyzedAt && (
                          <p className="text-[10px] text-zinc-600 mt-3 text-right">
                            Analizado: {new Date(data.analyzedAt).toLocaleString('es-MX')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* GRID DINÁMICO DE MÓDULOS */}
              <div className="flex flex-wrap gap-4 mb-8">
                {currentSector.modules?.map((mod, index) => {
                  const isActive = moduleAnimation.index === index;
                  const isHidden = moduleAnimation.index !== null && !isActive;

                  let moduleClass = "w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] min-h-[140px] opacity-100 p-5 border-zinc-800 bg-zinc-900/50 hover:border-[#007bff]/40 cursor-pointer";
                  
                  if (isActive) {
                    if (moduleAnimation.phase === 'expanding-right') {
                      moduleClass = "w-full min-h-[140px] opacity-100 p-5 border-[#007bff]/50 bg-zinc-900/80 cursor-default";
                    } else if (moduleAnimation.phase === 'expanding-down' || moduleAnimation.phase === 'content-visible') {
                      moduleClass = "w-full min-h-[550px] opacity-100 p-6 md:p-8 border-[#007bff]/50 bg-zinc-900/80 shadow-[0_0_30px_rgba(0,123,255,0.08)] cursor-default";
                    }
                  } else if (isHidden) {
                    moduleClass = "w-0 min-h-0 h-0 opacity-0 p-0 m-0 gap-0 border-transparent overflow-hidden";
                  }

                  return (
                    <div 
                      key={index} 
                      onClick={() => !isActive ? handleModuleClick(index, mod.name) : null}
                      className={`relative border rounded-2xl overflow-hidden transition-all duration-[830ms] ease-[cubic-bezier(0.16,1,0.3,1)] group ${moduleClass}`}
                    >
                      {!isHidden && (
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-[#007bff]/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></div>
                      )}
                      
                      <div className="flex justify-between items-start mb-4 relative z-10 whitespace-nowrap">
                        <div className={`p-2 rounded-lg bg-black border ${isActive ? 'border-[#007bff]/50 text-[#007bff]' : 'border-zinc-800 text-white group-hover:text-[#007bff] group-hover:border-[#007bff]/30'} transition-colors`}>
                          <mod.icon size={20} />
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-1 bg-black border border-zinc-800 rounded-full text-zinc-400">
                            {mod.status}
                          </span>
                          {isActive && moduleAnimation.phase === 'content-visible' && (
                            <button onClick={(e) => { e.stopPropagation(); handleCloseModule(); }} className="p-1 text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-full transition-colors animate-in fade-in">
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                      
                      <h3 className={`text-lg font-medium text-white relative z-10 transition-colors duration-500 ${isActive ? 'text-xl' : ''}`}>{mod.name}</h3>
                      <p className="text-xs text-zinc-500 mt-1 relative z-10">
                        {isActive && moduleAnimation.phase !== 'idle' ? 'Panel de control avanzado y métricas en tiempo real.' : 'Conectado a la matriz principal.'}
                      </p>

                      <div className={`transition-all duration-[830ms] ease-in-out ${isActive && moduleAnimation.phase === 'content-visible' ? 'opacity-100 max-h-[1500px] mt-8' : 'opacity-0 max-h-0 mt-0 overflow-hidden'}`}>
                        <div className="border-t border-zinc-800/50 pt-8">
                          
                          {/* ========================================= */}
                          {/* MÓDULO 1: GESTIÓN DE TALENTOS */}
                          {/* ========================================= */}
                          {mod.name === 'Gestión de Talentos' && (
                            <>
                              {/* HEADER + KPIs (info crítica en 5 segundos) */}
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Ecosistema de Talento — Skills-Based Model</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Ciclo hire-to-retirement • Analítica predictiva • Mapeo de microcompetencias</p>
                                </div>
                                <div className="flex items-center space-x-2 shrink-0">
                                  <button onClick={() => setImportModal({ moduleName: 'Gestión de Talentos' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Gestión de Talentos')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Exportar Datos</button>
                                </div>
                              </div>

                              {/* KPI STRIP — Max 9 KPIs, info en 5 segundos */}
                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '0ms' }}>
                                <button onClick={() => openEditEntry('KPI: Talentos', 0, { gpColaboradores: kpiValues.gpColaboradores, gpDesempeno: kpiValues.gpDesempeno, gpRiesgoFuga: kpiValues.gpRiesgoFuga, gpBrechasSkills: kpiValues.gpBrechasSkills })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase mb-1">Colaboradores Activos</p>
                                  <h3 className="text-2xl font-light text-white">{kpiValues.gpColaboradores}</h3>
                                  <p className="text-[10px] text-green-500 mt-1">+3 este trimestre</p>
                                </div>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase mb-1">Desempeño Promedio</p>
                                  <h3 className="text-2xl font-light text-white">{kpiValues.gpDesempeno}<span className="text-sm text-zinc-500">%</span></h3>
                                  <p className="text-[10px] text-[#007bff] mt-1">+2.4% vs Q1</p>
                                </div>
                                <div className="bg-zinc-950 border border-red-500/20 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase mb-1">Riesgo de Fuga</p>
                                  <h3 className="text-2xl font-light text-red-500">{kpiValues.gpRiesgoFuga}</h3>
                                  <p className="text-[10px] text-red-400 mt-1">Requiere intervención</p>
                                </div>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase mb-1">Brechas de Skills</p>
                                  <h3 className="text-2xl font-light text-yellow-500">{kpiValues.gpBrechasSkills}</h3>
                                  <p className="text-[10px] text-zinc-500 mt-1">Competencias bajo meta</p>
                                </div>
                              </div>

                              {/* MATRIZ DE DESEMPEÑO — Cards expandibles */}
                              <h5 className={`text-xs text-zinc-400 uppercase tracking-widest font-semibold mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>Matriz de Desempeño Individual</h5>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {talentData.map((talent, i) => {
                                  const isTalentExpanded = expandedTalentIndex === i;
                                  const riskColor = talent.flightRisk === 'high' ? 'text-red-500 bg-red-500/10 border-red-500/20' : talent.flightRisk === 'medium' ? 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' : 'text-green-500 bg-green-500/10 border-green-500/20';
                                  const riskLabel = talent.flightRisk === 'high' ? 'Alto' : talent.flightRisk === 'medium' ? 'Medio' : 'Bajo';
                                  const scoreColor = talent.score >= 90 ? 'text-[#007bff]' : talent.score >= 80 ? 'text-emerald-500' : 'text-yellow-500';
                                  const scoreLabel = talent.score >= 90 ? 'Sobresaliente' : talent.score >= 80 ? 'Óptimo' : 'En desarrollo';

                                  return (
                                    <div
                                      key={i}
                                      onClick={() => setExpandedTalentIndex(isTalentExpanded ? null : i)}
                                      style={{ animationDelay: `${(i + 1) * 120}ms` }}
                                      className={`bg-zinc-950 border ${isTalentExpanded ? 'border-[#007bff]/50 shadow-[0_0_25px_rgba(0,123,255,0.06)]' : 'border-zinc-800 hover:border-zinc-700'} rounded-xl p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`}
                                    >
                                      {/* Card Header */}
                                      <div className={`flex justify-between items-start ${isTalentExpanded ? 'mb-5 border-b border-zinc-800/50 pb-5' : ''} transition-all duration-[850ms]`}>
                                        <div className="flex items-center space-x-3">
                                          <div className={`w-10 h-10 rounded-full bg-zinc-900 border ${isTalentExpanded ? 'border-[#007bff]/50 text-[#007bff]' : 'border-zinc-800 text-zinc-400'} flex items-center justify-center text-sm font-medium transition-colors duration-[850ms]`}>
                                            {talent.name.split(' ').map(n => n[0]).join('')}
                                          </div>
                                          <div>
                                            <h5 className={`text-sm font-medium transition-colors duration-[850ms] ${isTalentExpanded ? 'text-[#007bff]' : 'text-white'}`}>{talent.name}</h5>
                                            <p className="text-[10px] text-zinc-500">{talent.role} • {talent.department}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2 shrink-0 ml-2">
                                          <span className={`text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider font-semibold ${riskColor}`}>
                                            Fuga: {riskLabel}
                                          </span>
                                          <button onClick={(e) => { e.stopPropagation(); openEditEntry('Gestión de Talentos', i, { name: talent.name, role: talent.role, department: talent.department, profile: talent.profile, score: talent.score, tenure: talent.tenure, flightRisk: talent.flightRisk, recommendations: talent.recommendations }); }} className="p-1.5 rounded-md text-zinc-500 hover:text-yellow-400 hover:bg-yellow-500/10 transition-colors" title="Editar talento">
                                            <Pencil size={12} />
                                          </button>
                                          <div className={`p-1.5 rounded-md transition-colors duration-[850ms] ${isTalentExpanded ? 'bg-[#007bff]/10' : 'bg-transparent'}`}>
                                            <ChevronDown size={14} className={`text-zinc-500 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isTalentExpanded ? 'rotate-180 text-[#007bff]' : ''}`} />
                                          </div>
                                        </div>
                                      </div>

                                      {/* Score + perfil resumen (siempre visible) */}
                                      {!isTalentExpanded && (
                                        <div className="mt-3 flex items-center justify-between">
                                          <div className="flex items-center space-x-3 flex-1">
                                            <div className="flex-1">
                                              <div className="flex justify-between items-center mb-1">
                                                <span className="text-[10px] text-zinc-500 uppercase">Score Global</span>
                                                <span className={`text-[10px] font-mono font-medium ${scoreColor}`}>{talent.score}% — {scoreLabel}</span>
                                              </div>
                                              <div className="w-full bg-black border border-zinc-800 rounded-full h-1.5 overflow-hidden">
                                                <div className={`h-full rounded-full bg-[#007bff] shadow-[0_0_8px_rgba(0,123,255,0.4)]`} style={{ width: `${talent.score}%` }}></div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* CONTENIDO EXPANDIDO */}
                                      <div className={`grid transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isTalentExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                        <div className="overflow-hidden">
                                          <div className="space-y-5">

                                            {/* Score + Info */}
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                              <div className="bg-black/40 p-3 rounded-lg border border-zinc-900">
                                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Score</p>
                                                <p className={`text-lg font-medium ${scoreColor}`}>{talent.score}%</p>
                                                <p className={`text-[9px] ${scoreColor} uppercase mt-0.5`}>{scoreLabel}</p>
                                              </div>
                                              <div className="bg-black/40 p-3 rounded-lg border border-zinc-900">
                                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Perfil</p>
                                                <p className="text-xs text-zinc-300 font-medium">{talent.profile}</p>
                                              </div>
                                              <div className="bg-black/40 p-3 rounded-lg border border-zinc-900">
                                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Antigüedad</p>
                                                <p className="text-xs text-zinc-300 font-medium">{talent.tenure}</p>
                                              </div>
                                              <div className="bg-black/40 p-3 rounded-lg border border-zinc-900">
                                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Próx. Evaluación</p>
                                                <p className="text-xs text-zinc-300 font-medium">{talent.nextEval}</p>
                                              </div>
                                            </div>

                                            {/* MAPA DE MICROCOMPETENCIAS (Skills-Based) */}
                                            <div>
                                              <p className="text-[10px] text-[#007bff] uppercase font-medium mb-3 flex items-center space-x-1.5">
                                                <Brain size={12} /> <span>Mapa de Microcompetencias (AI-Mapped)</span>
                                              </p>
                                              <div className="space-y-2.5">
                                                {talent.skills.map((skill, si) => {
                                                  const gap = skill.required - skill.level;
                                                  const hasGap = gap > 0;
                                                  return (
                                                    <div key={si} className="bg-black/30 p-2.5 rounded-lg border border-zinc-900">
                                                      <div className="flex justify-between items-center mb-1.5">
                                                        <span className="text-xs text-zinc-300 font-medium">{skill.name}</span>
                                                        <div className="flex items-center space-x-2">
                                                          {hasGap && <span className="text-[9px] text-red-400 font-mono">Brecha: -{gap}%</span>}
                                                          <span className="text-[10px] font-mono text-zinc-400">{skill.level}% / {skill.required}%</span>
                                                        </div>
                                                      </div>
                                                      <div className="relative w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                                                        <div className={`absolute top-0 left-0 h-full rounded-full ${hasGap ? 'bg-yellow-500' : 'bg-green-500'} shadow-[0_0_6px_${hasGap ? 'rgba(234,179,8,0.4)' : 'rgba(34,197,94,0.4)'}]`} style={{ width: `${skill.level}%` }}></div>
                                                        <div className="absolute top-0 h-full w-0.5 bg-zinc-400/50" style={{ left: `${skill.required}%` }} title={`Meta: ${skill.required}%`}></div>
                                                      </div>
                                                    </div>
                                                  );
                                                })}
                                              </div>
                                            </div>

                                            {/* OBJETIVOS (OKRs) */}
                                            <div>
                                              <p className="text-[10px] text-[#007bff] uppercase font-medium mb-3 flex items-center space-x-1.5">
                                                <TrendingUp size={12} /> <span>Objetivos Activos (OKRs)</span>
                                              </p>
                                              <div className="space-y-2">
                                                {talent.objectives.map((obj, oi) => (
                                                  <div key={oi} className="bg-black/30 p-3 rounded-lg border border-zinc-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                    <div className="flex-1">
                                                      <p className="text-xs text-zinc-300">{obj.text}</p>
                                                      <div className="flex items-center space-x-2 mt-1.5">
                                                        <div className="flex-1 bg-zinc-900 rounded-full h-1 overflow-hidden">
                                                          <div className={`h-full rounded-full ${obj.status === 'Completado' ? 'bg-green-500' : obj.status === 'Atrasado' ? 'bg-red-500' : 'bg-[#007bff]'}`} style={{ width: `${obj.progress}%` }}></div>
                                                        </div>
                                                        <span className="text-[10px] font-mono text-zinc-400 shrink-0">{obj.progress}%</span>
                                                      </div>
                                                    </div>
                                                    <span className={`text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider font-semibold shrink-0 ${obj.status === 'Completado' ? 'text-green-500 bg-green-500/10 border-green-500/20' : obj.status === 'Atrasado' ? 'text-red-500 bg-red-500/10 border-red-500/20' : 'text-[#007bff] bg-[#007bff]/10 border-[#007bff]/20'}`}>
                                                      {obj.status}
                                                    </span>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>

                                            {/* RECOMENDACIÓN AI */}
                                            <div className={`p-3.5 rounded-xl border ${talent.flightRisk === 'high' ? 'bg-red-500/5 border-red-500/20' : 'bg-[#007bff]/5 border-[#007bff]/20'}`}>
                                              <p className="text-[10px] uppercase font-medium mb-1.5 flex items-center space-x-1.5 text-[#007bff]">
                                                <Sparkles size={12} /> <span>Recomendación Asistente IA</span>
                                              </p>
                                              <p className="text-xs text-zinc-300 leading-relaxed">{talent.recommendations}</p>
                                            </div>

                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* MÓDULO 2: ASISTENCIAS */}
                          {/* ========================================= */}
                          {mod.name === 'Asistencias' && (
                            <>
                              {/* Header */}
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Control de Asistencia Inteligente</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Geofencing • Análisis de patrones AI • Monitoreo en tiempo real</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Asistencias' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Asistencias')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Exportar Datos</button>
                                </div>
                              </div>

                              {/* KPI Strip */}
                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Asistencias', 0, { gpTasaAsistencia: kpiValues.gpTasaAsistencia, gpPuntualidad: kpiValues.gpPuntualidad, gpHorasExtra: kpiValues.gpHorasExtra, gpIncidencias: kpiValues.gpIncidencias })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "TASA DE ASISTENCIA", value: kpiValues.gpTasaAsistencia, sub: "+1.8% vs mes anterior", subColor: "text-green-400" },
                                  { label: "PUNTUALIDAD PROMEDIO", value: kpiValues.gpPuntualidad, sub: "Meta: 95%", subColor: "text-yellow-400" },
                                  { label: "HORAS EXTRA MES", value: kpiValues.gpHorasExtra, sub: "hrs acumuladas", subColor: "text-zinc-400" },
                                  { label: "INCIDENCIAS ACTIVAS", value: kpiValues.gpIncidencias, sub: "Requieren revisión", subColor: "text-red-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Section title */}
                              <h4 className={`text-sm font-medium text-zinc-300 uppercase tracking-wider mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                Registro Semanal Individual
                              </h4>

                              {/* Employee cards */}
                              <div className="space-y-3">
                                {attendanceData.map((emp, i) => {
                                  const isAttExpanded = expandedAttIndex === i;
                                  const punctColor = emp.monthly.punctuality >= 90 ? 'text-green-400' : emp.monthly.punctuality >= 75 ? 'text-yellow-400' : 'text-red-400';
                                  const modalityColor = emp.modality === 'Presencial' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : emp.modality === 'Remoto' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';

                                  return (
                                    <div
                                      key={i}
                                      style={{ animationDelay: `${(i + 3) * 100}ms` }}
                                      className={`bg-zinc-950 border ${isAttExpanded ? 'border-[#007bff]/50 shadow-[0_0_20px_rgba(0,123,255,0.05)]' : 'border-zinc-800 hover:border-zinc-700'} rounded-xl p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`}
                                      onClick={() => setExpandedAttIndex(isAttExpanded ? null : i)}
                                    >
                                      {/* Card header */}
                                      <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-3">
                                          <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-300">
                                            {emp.name.split(' ').map(n => n[0]).join('')}
                                          </div>
                                          <div>
                                            <h5 className="text-sm font-medium text-white">{emp.name}</h5>
                                            <p className="text-[10px] text-zinc-500">{emp.role} • {emp.department}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${modalityColor}`}>{emp.modality}</span>
                                          <ChevronDown size={16} className={`text-zinc-500 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isAttExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                      </div>

                                      {/* Weekly heatmap - always visible */}
                                      <div className="flex items-center space-x-1.5 mt-4 bg-black/50 p-2 rounded-lg border border-zinc-800/50">
                                        {emp.week.map((d, j) => {
                                          let cls = '';
                                          if (d.status === 'ontime') cls = 'bg-[#007bff]/10 text-[#007bff] border-[#007bff]/30';
                                          else if (d.status === 'absent') cls = 'bg-red-500/10 text-red-500 border-red-500/30';
                                          else if (d.status === 'late') cls = 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
                                          else if (d.status === 'vacation') cls = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';

                                          return (
                                            <div key={j} title={`${d.day}: ${d.status === 'ontime' ? 'A tiempo' : d.status === 'late' ? 'Retardo' : d.status === 'absent' ? 'Ausencia' : 'Vacación'} ${d.checkIn !== '—' ? '| Entrada: ' + d.checkIn : ''}`}
                                              className={`flex-1 h-8 rounded-md flex items-center justify-center text-[10px] font-medium border ${cls} cursor-help transition-colors hover:brightness-125`}>
                                              {d.day}
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Punctuality score bar */}
                                      <div className="flex items-center justify-between mt-3">
                                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Puntualidad</p>
                                        <p className={`text-xs font-semibold ${punctColor}`}>{emp.monthly.punctuality}%</p>
                                      </div>
                                      <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-[850ms] ${emp.monthly.punctuality >= 90 ? 'bg-green-500' : emp.monthly.punctuality >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${emp.monthly.punctuality}%` }} />
                                      </div>

                                      {/* Expanded detail */}
                                      <div className={`transition-all duration-[830ms] ease-in-out ${isAttExpanded ? 'opacity-100 max-h-[1200px] mt-6' : 'opacity-0 max-h-0 mt-0 overflow-hidden'}`}>
                                        <div className="border-t border-zinc-800/50 pt-6">

                                          {/* Stats grid */}
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Días Trabajados</p>
                                              <p className="text-lg font-semibold text-white mt-0.5">{emp.monthly.worked}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Ausencias</p>
                                              <p className={`text-lg font-semibold mt-0.5 ${emp.monthly.absences > 0 ? 'text-red-400' : 'text-green-400'}`}>{emp.monthly.absences}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Retardos</p>
                                              <p className={`text-lg font-semibold mt-0.5 ${emp.monthly.lates > 3 ? 'text-red-400' : emp.monthly.lates > 0 ? 'text-yellow-400' : 'text-green-400'}`}>{emp.monthly.lates}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Horas Extra</p>
                                              <p className={`text-lg font-semibold mt-0.5 ${emp.monthly.overtime > 20 ? 'text-red-400' : 'text-white'}`}>{emp.monthly.overtime}h</p>
                                            </div>
                                          </div>

                                          {/* Check-in/out detail table */}
                                          <h5 className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium mb-3 flex items-center space-x-1.5">
                                            <Calendar size={12} />
                                            <span>Detalle de Registros — Semana Actual</span>
                                          </h5>
                                          <div className="bg-black border border-zinc-800 rounded-lg overflow-hidden mb-6">
                                            <div className="grid grid-cols-5 gap-px text-[10px] text-zinc-500 uppercase tracking-wider bg-zinc-900 p-2.5">
                                              <span>Día</span><span>Entrada</span><span>Salida</span><span>Ubicación</span><span>Estado</span>
                                            </div>
                                            {emp.week.map((d, j) => {
                                              const stLabel = d.status === 'ontime' ? 'A tiempo' : d.status === 'late' ? 'Retardo' : d.status === 'absent' ? 'Ausencia' : 'Vacación';
                                              const stColor = d.status === 'ontime' ? 'text-[#007bff]' : d.status === 'late' ? 'text-yellow-400' : d.status === 'absent' ? 'text-red-400' : 'text-emerald-400';
                                              return (
                                                <div key={j} className="grid grid-cols-5 gap-px text-xs p-2.5 border-t border-zinc-800/50 items-center">
                                                  <span className="text-white font-medium">{d.day}</span>
                                                  <span className="text-zinc-300">{d.checkIn}</span>
                                                  <span className="text-zinc-300">{d.checkOut}</span>
                                                  <span className="text-zinc-400 flex items-center space-x-1">
                                                    <span>{d.location}</span>
                                                    {d.verified && <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" title="Ubicación verificada" />}
                                                  </span>
                                                  <span className={`font-medium ${stColor}`}>{stLabel}</span>
                                                </div>
                                              );
                                            })}
                                          </div>

                                          {/* AI Insight */}
                                          <div className="bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4">
                                            <h5 className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-2">
                                              <Sparkles size={12} />
                                              <span>Análisis Asistente IA</span>
                                            </h5>
                                            <p className="text-xs text-zinc-300 leading-relaxed">{emp.insight}</p>
                                          </div>

                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* MÓDULO 3: PREFERENCIAS */}
                          {/* ========================================= */}
                          {mod.name === 'Preferencias' && (
                            <>
                              {/* Header */}
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Cultura, Engagement y Preferencias</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Encuestas de pulso • eNPS • Mapa de satisfacción • Retención predictiva</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Preferencias' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Preferencias')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Lanzar Encuesta</button>
                                </div>
                              </div>

                              {/* KPI Strip */}
                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Preferencias', 0, { gpEnps: kpiValues.gpEnps, gpEngagement: kpiValues.gpEngagement, gpSatisfaccion: kpiValues.gpSatisfaccion, gpUltimaEncuesta: kpiValues.gpUltimaEncuesta })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "eNPS ORGANIZACIONAL", value: kpiValues.gpEnps, sub: "Bueno (meta: +50)", subColor: "text-green-400" },
                                  { label: "ENGAGEMENT PROMEDIO", value: kpiValues.gpEngagement, sub: "↑3% vs Q4 2025", subColor: "text-green-400" },
                                  { label: "SATISFACCIÓN LABORAL", value: kpiValues.gpSatisfaccion, sub: "Encuesta Abr 2026", subColor: "text-zinc-400" },
                                  { label: "ÚLTIMA ENCUESTA PULSO", value: kpiValues.gpUltimaEncuesta, sub: "28 Abr 2026", subColor: "text-zinc-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Section title */}
                              <h4 className={`text-sm font-medium text-zinc-300 uppercase tracking-wider mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                Perfil Individual de Engagement
                              </h4>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {preferencesData.map((pref, i) => {
                                  const isPrefExpanded = expandedPrefIndex === i;
                                  const engColor = pref.engagementScore >= 80 ? 'text-green-400' : pref.engagementScore >= 65 ? 'text-yellow-400' : 'text-red-400';
                                  const engBarColor = pref.engagementScore >= 80 ? 'bg-green-500' : pref.engagementScore >= 65 ? 'bg-yellow-500' : 'bg-red-500';
                                  const engLabel = pref.engagementScore >= 80 ? 'Alto' : pref.engagementScore >= 65 ? 'Medio' : 'Crítico';

                                  return (
                                    <div
                                      key={i}
                                      onClick={() => setExpandedPrefIndex(isPrefExpanded ? null : i)}
                                      style={{ animationDelay: `${(i + 3) * 100}ms` }}
                                      className={`bg-zinc-950 border ${isPrefExpanded ? 'border-[#007bff]/50 shadow-[0_0_20px_rgba(0,123,255,0.05)]' : 'border-zinc-800 hover:border-zinc-700'} rounded-xl p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`}
                                    >
                                      {/* Card header */}
                                      <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-3">
                                          <div className={`w-10 h-10 rounded-full bg-zinc-900 border ${isPrefExpanded ? 'border-[#007bff]/50 text-[#007bff]' : 'border-zinc-800 text-zinc-400'} flex items-center justify-center text-xs font-semibold transition-colors duration-[850ms]`}>
                                            {pref.name.split(' ').map(n => n[0]).join('')}
                                          </div>
                                          <div>
                                            <h5 className={`text-sm font-medium transition-colors duration-[850ms] ${isPrefExpanded ? 'text-[#007bff]' : 'text-white'}`}>{pref.name}</h5>
                                            <p className="text-[10px] text-zinc-500">{pref.role} • {pref.department}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${pref.engagementScore >= 80 ? 'bg-green-500/10 text-green-400 border-green-500/20' : pref.engagementScore >= 65 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                            {engLabel}
                                          </span>
                                          <ChevronDown size={16} className={`text-zinc-500 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isPrefExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                      </div>

                                      {/* Engagement score bar */}
                                      <div className="mt-4">
                                        <div className="flex items-center justify-between mb-1">
                                          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Engagement</p>
                                          <p className={`text-xs font-semibold ${engColor}`}>{pref.engagementScore}%</p>
                                        </div>
                                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                          <div className={`h-full rounded-full transition-all duration-[850ms] ${engBarColor}`} style={{ width: `${pref.engagementScore}%` }} />
                                        </div>
                                      </div>

                                      {/* Personality badge */}
                                      <div className="mt-3">
                                        <span className="text-[9px] text-zinc-400 bg-zinc-900 px-2 py-1 rounded border border-zinc-800 uppercase tracking-wider font-semibold">
                                          {pref.personality}
                                        </span>
                                      </div>

                                      {/* Expanded detail */}
                                      <div className={`transition-all duration-[830ms] ease-in-out ${isPrefExpanded ? 'opacity-100 max-h-[1500px] mt-6' : 'opacity-0 max-h-0 mt-0 overflow-hidden'}`}>
                                        <div className="border-t border-zinc-800/50 pt-5 space-y-5">

                                          {/* Satisfaction bars */}
                                          <div>
                                            <p className="text-[10px] text-[#007bff] uppercase font-medium mb-3 flex items-center space-x-1.5">
                                              <BarChart3 size={12} />
                                              <span>Mapa de Satisfacción (Encuesta Pulso)</span>
                                            </p>
                                            <div className="space-y-2.5">
                                              {pref.satisfaction.map((s, si) => {
                                                const sColor = s.score >= 80 ? 'bg-green-500' : s.score >= 60 ? 'bg-yellow-500' : 'bg-red-500';
                                                const sText = s.score >= 80 ? 'text-green-400' : s.score >= 60 ? 'text-yellow-400' : 'text-red-400';
                                                return (
                                                  <div key={si}>
                                                    <div className="flex justify-between items-center mb-1">
                                                      <span className="text-[11px] text-zinc-400">{s.area}</span>
                                                      <span className={`text-[11px] font-semibold ${sText}`}>{s.score}%</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                                      <div className={`h-full rounded-full ${sColor}`} style={{ width: `${s.score}%` }} />
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>

                                          {/* Communication & Environment */}
                                          <div>
                                            <p className="text-[10px] text-[#007bff] uppercase font-medium mb-2 flex items-center space-x-1.5"><MessageSquare size={12} /> <span>Trato Ideal y Feedback</span></p>
                                            <p className="text-xs text-zinc-300 bg-black/50 p-2.5 rounded-lg border border-zinc-900 leading-relaxed">{pref.feedbackPreference}</p>
                                          </div>

                                          <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-black/30 p-2.5 rounded-lg border border-zinc-900">
                                              <p className="text-[10px] text-[#007bff] uppercase font-medium mb-1 flex items-center space-x-1.5"><Calendar size={12} /> <span>Vacaciones</span></p>
                                              <p className="text-xs text-zinc-300 font-medium mt-1">{pref.vacationPreference}</p>
                                            </div>
                                            <div className="bg-black/30 p-2.5 rounded-lg border border-zinc-900">
                                              <p className="text-[10px] text-[#007bff] uppercase font-medium mb-1 flex items-center space-x-1.5"><Globe size={12} /> <span>Entorno</span></p>
                                              <p className="text-xs text-zinc-300 font-medium mt-1">{pref.workEnv}</p>
                                            </div>
                                          </div>

                                          {/* Benefits priorities */}
                                          <div>
                                            <p className="text-[10px] text-[#007bff] uppercase font-medium mb-2 flex items-center space-x-1.5"><Zap size={12} /> <span>Beneficios Prioritarios</span></p>
                                            <div className="flex flex-wrap gap-1.5">
                                              {pref.benefitsPriority.map((b, bi) => (
                                                <span key={bi} className="text-[10px] text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-md">{b}</span>
                                              ))}
                                            </div>
                                          </div>

                                          {/* AI Insight */}
                                          <div className="bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4">
                                            <h5 className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-2">
                                              <Sparkles size={12} />
                                              <span>Análisis Asistente IA</span>
                                            </h5>
                                            <p className="text-xs text-zinc-300 leading-relaxed">{pref.insight}</p>
                                          </div>

                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* MÓDULO 4: QUEJAS Y SOLICITUDES */}
                          {/* ========================================= */}
                          {mod.name === 'Quejas y Solicitudes' && (
                            <>
                              {/* Header */}
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Buzón Interno de Recursos Humanos</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Gestión de tickets • SLA tracking • Priorización AI • Portal self-service</p>
                                </div>
                                <button onClick={() => openDataEntry('Quejas y Solicitudes')} className="text-xs text-white bg-[#007bff] hover:bg-[#0056b3] px-3 py-1.5 rounded-lg transition-colors shadow-[0_0_10px_rgba(0,123,255,0.3)] flex items-center space-x-1"><Plus size={12} /><span>Nueva Solicitud</span></button>
                              </div>

                              {/* KPI Strip */}
                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "TICKETS TOTALES", value: String(requestsData.length), sub: "Mayo 2026", subColor: "text-zinc-400" },
                                  { label: "PENDIENTES", value: String(requestsData.filter(r => r.status === 'Pendiente').length), sub: "Requieren asignación", subColor: "text-yellow-400" },
                                  { label: "EN REVISIÓN", value: String(requestsData.filter(r => r.status === 'En Revisión').length), sub: "En proceso", subColor: "text-[#007bff]" },
                                  { label: "RESUELTOS", value: String(requestsData.filter(r => r.status === 'Resuelta').length), sub: "Cerrados este mes", subColor: "text-green-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Section title */}
                              <h4 className={`text-sm font-medium text-zinc-300 uppercase tracking-wider mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                Tickets Activos
                              </h4>

                              <div className="space-y-3">
                                {requestsData.map((req, i) => {
                                  const isReqExpanded = expandedReqIndex === i;
                                  const statusColor = req.status === 'Pendiente' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                    req.status === 'En Revisión' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                    'bg-green-500/10 text-green-400 border-green-500/20';
                                  const prioColor = req.priority === 'Alta' ? 'text-red-400' : req.priority === 'Media' ? 'text-yellow-400' : 'text-zinc-400';

                                  return (
                                    <div
                                      key={i}
                                      onClick={() => setExpandedReqIndex(isReqExpanded ? null : i)}
                                      style={{ animationDelay: `${(i + 3) * 100}ms` }}
                                      className={`bg-zinc-950 border ${isReqExpanded ? 'border-[#007bff]/50 shadow-[0_0_20px_rgba(0,123,255,0.05)]' : 'border-zinc-800 hover:border-zinc-700'} rounded-xl p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`}
                                    >
                                      {/* Card header */}
                                      <div className="flex justify-between items-start">
                                        <div className="flex items-start space-x-3">
                                          <div className={`p-2.5 rounded-lg border ${req.bgIcon} ${req.borderColor} ${req.iconColor} shrink-0`}>
                                            {req.type === 'Queja' ? <ShieldAlert size={16} /> : <MessageSquare size={16} />}
                                          </div>
                                          <div>
                                            <div className="flex items-center space-x-2">
                                              <span className="text-[10px] text-zinc-500 font-mono">{req.id}</span>
                                              <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${req.type === 'Queja' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-[#007bff]/10 text-[#007bff] border-[#007bff]/20'}`}>{req.type}</span>
                                            </div>
                                            <h5 className={`text-sm font-medium mt-1 transition-colors duration-[850ms] ${isReqExpanded ? 'text-[#007bff]' : 'text-white'} leading-tight`}>{req.title}</h5>
                                            <p className="text-[10px] text-zinc-500 mt-1">{req.employee} • {req.date}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2 shrink-0 ml-2">
                                          <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${statusColor}`}>
                                            {req.status}
                                          </span>
                                          <button onClick={(e) => { e.stopPropagation(); openEditEntry('Quejas y Solicitudes', i, { type: req.type, employee: req.employee, role: req.role, title: req.title, priority: req.priority, category: req.category, description: req.description, status: req.status, assignedTo: req.assignedTo }); }} className="p-1.5 rounded-md text-zinc-500 hover:text-yellow-400 hover:bg-yellow-500/10 transition-colors" title="Editar ticket">
                                            <Pencil size={12} />
                                          </button>
                                          <ChevronDown size={16} className={`text-zinc-500 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isReqExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                      </div>

                                      {/* Expanded detail */}
                                      <div className={`transition-all duration-[830ms] ease-in-out ${isReqExpanded ? 'opacity-100 max-h-[1200px] mt-6' : 'opacity-0 max-h-0 mt-0 overflow-hidden'}`}>
                                        <div className="border-t border-zinc-800/50 pt-5 space-y-4">

                                          {/* Metadata grid */}
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Prioridad</p>
                                              <p className={`text-sm font-semibold mt-0.5 ${prioColor}`}>{req.priority}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Categoría</p>
                                              <p className="text-sm font-semibold text-white mt-0.5">{req.category}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Asignado a</p>
                                              <p className={`text-sm font-semibold mt-0.5 ${req.assignedTo === 'Sin asignar' ? 'text-yellow-400' : 'text-white'}`}>{req.assignedTo}</p>
                                            </div>
                                            <div className="bg-black border border-zinc-800 rounded-lg p-3">
                                              <p className="text-[10px] text-zinc-500 uppercase">Solicitante</p>
                                              <p className="text-sm font-semibold text-white mt-0.5">{req.employee}</p>
                                            </div>
                                          </div>

                                          {/* Description */}
                                          <div>
                                            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium mb-2">Descripción del Ticket</p>
                                            <div className="bg-black/40 p-3.5 rounded-lg border border-zinc-900/50">
                                              <p className="text-xs text-zinc-300 leading-relaxed">{req.description}</p>
                                            </div>
                                          </div>

                                          {/* AI Analysis */}
                                          <div className="bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4">
                                            <h5 className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-2">
                                              <Sparkles size={12} />
                                              <span>Análisis y Recomendación Asistente IA</span>
                                            </h5>
                                            <p className="text-xs text-zinc-300 leading-relaxed">{req.aiAnalysis}</p>
                                          </div>

                                          {/* Action button */}
                                          {req.status !== 'Resuelta' && (
                                            <div className="flex justify-end">
                                              <button className="text-[11px] font-medium text-[#007bff] hover:text-white bg-[#007bff]/10 hover:bg-[#007bff] border border-[#007bff]/20 px-4 py-2 rounded-lg transition-colors">
                                                Atender Ticket
                                              </button>
                                            </div>
                                          )}

                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* MÓDULO 5: CAPACITACIÓN (LXP) */}
                          {/* ========================================= */}
                          {mod.name === 'Capacitación' && (
                            <>
                              {/* Header */}
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Plataforma LXP — Rutas de Aprendizaje</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Learning Experience Platform • Vinculación a brechas de skills • Certificaciones</p>
                                </div>
                                <button onClick={() => openDataEntry('Capacitación')} className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Asignar Curso</span></button>
                              </div>

                              {/* KPI Strip */}
                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "CURSOS ACTIVOS", value: String(trainingData.reduce((a, t) => a + t.courses.filter(c => c.status !== 'Completado' && c.status !== 'Sin iniciar').length, 0)), sub: "En progreso", subColor: "text-[#007bff]" },
                                  { label: "TASA COMPLETITUD", value: Math.round(trainingData.reduce((a, t) => a + t.courses.filter(c => c.status === 'Completado').length, 0) / trainingData.reduce((a, t) => a + t.courses.length, 0) * 100) + "%", sub: "Cursos terminados", subColor: "text-green-400" },
                                  { label: "HORAS INVERTIDAS", value: trainingData.reduce((a, t) => a + t.totalHours, 0) + "h", sub: "Acumulado trimestral", subColor: "text-zinc-400" },
                                  { label: "CERTIFICACIONES", value: String(trainingData.reduce((a, t) => a + t.certifications, 0)), sub: "Obtenidas este ciclo", subColor: "text-green-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Section title */}
                              <h4 className={`text-sm font-medium text-zinc-300 uppercase tracking-wider mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                Rutas de Aprendizaje por Colaborador
                              </h4>

                              <div className="space-y-3">
                                {trainingData.map((train, i) => {
                                  const overallProgress = Math.round(train.courses.reduce((a, c) => a + c.progress, 0) / train.courses.length);
                                  const hasAtrasado = train.courses.some(c => c.status === 'Atrasado');
                                  const allComplete = train.courses.every(c => c.status === 'Completado');
                                  const statusLabel = allComplete ? 'Completada' : hasAtrasado ? 'Atrasado' : 'En curso';
                                  const statusColor = allComplete ? 'bg-green-500/10 text-green-400 border-green-500/20' : hasAtrasado ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-[#007bff]/10 text-[#007bff] border-[#007bff]/20';
                                  const barColor = allComplete ? 'bg-green-500' : hasAtrasado ? 'bg-red-500' : 'bg-[#007bff]';
                                  const textColor = allComplete ? 'text-green-400' : hasAtrasado ? 'text-red-400' : 'text-[#007bff]';

                                  return (
                                    <div
                                      key={i}
                                      style={{ animationDelay: `${(i + 3) * 100}ms` }}
                                      className={`bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`}
                                    >
                                      {/* Card header */}
                                      <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-3">
                                          <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-300">
                                            {train.name.split(' ').map(n => n[0]).join('')}
                                          </div>
                                          <div>
                                            <h5 className="text-sm font-medium text-white">{train.name}</h5>
                                            <p className="text-[10px] text-zinc-500">{train.role} • {train.department}</p>
                                          </div>
                                        </div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${statusColor}`}>
                                          {statusLabel}
                                        </span>
                                      </div>

                                      {/* Learning path name */}
                                      <div className="mt-3 flex items-center space-x-1.5">
                                        <Brain size={12} className="text-[#007bff]" />
                                        <span className="text-[11px] text-[#007bff] font-medium">{train.learningPath}</span>
                                      </div>

                                      {/* Courses list */}
                                      <div className="mt-3 space-y-2">
                                        {train.courses.map((course, ci) => {
                                          const cBarColor = course.status === 'Completado' ? 'bg-green-500' : course.status === 'Atrasado' ? 'bg-red-500' : course.status === 'Sin iniciar' ? 'bg-zinc-700' : 'bg-[#007bff]';
                                          const cTextColor = course.status === 'Completado' ? 'text-green-400' : course.status === 'Atrasado' ? 'text-red-400' : course.status === 'Sin iniciar' ? 'text-zinc-500' : 'text-[#007bff]';
                                          return (
                                            <div key={ci} className="bg-black/50 border border-zinc-800/50 rounded-lg p-3">
                                              <div className="flex justify-between items-center mb-1.5">
                                                <span className="text-xs text-zinc-300">{course.name}</span>
                                                <span className={`text-[10px] font-semibold ${cTextColor}`}>{course.progress}%</span>
                                              </div>
                                              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full transition-all duration-1000 ${cBarColor}`} style={{ width: `${course.progress}%` }} />
                                              </div>
                                              <div className="flex items-center justify-between mt-1.5">
                                                <span className="text-[9px] text-zinc-600">{course.type} • {course.hours}h invertidas</span>
                                                <span className={`text-[9px] font-medium ${cTextColor}`}>{course.status}</span>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Stats row */}
                                      <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500">
                                        <span>{train.totalHours}h totales • {train.certifications} cert.</span>
                                        <span className="text-zinc-400">Brecha: <span className="text-yellow-400">{train.skillGap}</span></span>
                                      </div>

                                      {/* AI Insight */}
                                      <div className="mt-3 bg-[#007bff]/5 border border-[#007bff]/20 rounded-lg p-3">
                                        <p className="text-[10px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1 mb-1">
                                          <Sparkles size={10} />
                                          <span>Asistente IA</span>
                                        </p>
                                        <p className="text-[11px] text-zinc-300 leading-relaxed">{train.insight}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* SECTOR CONTABILIDAD: 10 MÓDULOS FINANCIEROS */}
                          {/* ========================================= */}

                          {/* 1. Resumen Ejecutivo */}
                          {mod.name === 'Resumen Ejecutivo' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Snapshot Financiero Ejecutivo</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Métricas YTD • Cierre automático • Alertas en tiempo real</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {recalcMessage && (
                                    <span className={`text-[10px] px-2 py-1 rounded-md ${recalcMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                                      {recalcMessage.text}
                                    </span>
                                  )}
                                  <button
                                    onClick={handleRecalculateFinance}
                                    disabled={isRecalculating}
                                    title="Recalcula EBITDA, Margen, Utilidad Neta, FCL, DSO, Capital de Trabajo, ROE..."
                                    className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 disabled:opacity-50 disabled:cursor-wait px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"
                                  >
                                    <Sparkles size={11} className={isRecalculating ? 'animate-spin' : ''} />
                                    <span>{isRecalculating ? 'Calculando...' : 'Recalcular KPIs'}</span>
                                  </button>
                                  <button onClick={() => setImportModal({ moduleName: 'Resumen Ejecutivo' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Resumen Ejecutivo')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Descargar PDF</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Resumen Ejecutivo', 0, { ctIngresos: kpiValues.ctIngresos, ctMargenEbitda: kpiValues.ctMargenEbitda, ctFlujoCaja: kpiValues.ctFlujoCaja, ctDso: kpiValues.ctDso })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "INGRESOS TOTALES", value: kpiValues.ctIngresos, sub: "+8.4% vs mes anterior", subColor: "text-green-400" },
                                  { label: "MARGEN EBITDA", value: kpiValues.ctMargenEbitda, sub: "+2.1% vs presupuesto", subColor: "text-green-400" },
                                  { label: "FLUJO DE CAJA LIBRE", value: kpiValues.ctFlujoCaja, sub: "-1.2% vs mes anterior", subColor: "text-red-400" },
                                  { label: "DÍAS DE COBRO (DSO)", value: kpiValues.ctDso, sub: "Meta: <30 días", subColor: "text-yellow-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Health indicators */}
                              <div className={`grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '240ms' }}>
                                {[
                                  { label: "Cierre Contable", status: "Completado", color: "text-green-400 bg-green-500/10 border-green-500/20" },
                                  { label: "Conciliación Bancaria", status: "En proceso", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
                                  { label: "Cumplimiento Fiscal", status: "Al corriente", color: "text-green-400 bg-green-500/10 border-green-500/20" },
                                ].map((h, hi) => (
                                  <div key={hi} className={`border rounded-lg p-3 flex items-center justify-between ${h.color}`}>
                                    <span className="text-xs font-medium">{h.label}</span>
                                    <span className="text-[10px] font-semibold uppercase">{h.status}</span>
                                  </div>
                                ))}
                              </div>

                              {/* AI Alert */}
                              <div className={`bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-start space-x-3 mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <ShieldAlert size={18} className="text-red-500 shrink-0 mt-0.5" />
                                <div>
                                  <h5 className="text-xs font-medium text-red-400 uppercase tracking-wider">Alerta Asistente IA</h5>
                                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">La rotación de cartera ha aumentado a 45 días (meta: 30d), impactando el flujo de caja operativo proyectado. Se recomienda revisión de políticas de cobranza y aging de clientes top 10.</p>
                                </div>
                              </div>
                            </>
                          )}

                          {/* 2. Estado de Resultados (P&L) */}
                          {mod.name === 'Estado de Resultados (P&L)' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Estado de Resultados — Cascada P&L</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Período: Mayo 2026 • Cierre automático completado</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Estado de Resultados (P&L)' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Estado de Resultados (P&L)')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Exportar</button>
                                </div>
                              </div>

                              <div className={`space-y-2.5 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: P&L', 0, { ctIngresosOp: kpiValues.ctIngresosOp, ctCogs: kpiValues.ctCogs, ctMargenBruto: kpiValues.ctMargenBruto, ctOpex: kpiValues.ctOpex, ctEbitda: kpiValues.ctEbitda, ctUtilidadNeta: kpiValues.ctUtilidadNeta })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: 'Ingresos Operativos', val: kpiValues.ctIngresosOp, pct: '100%', w: '100%', color: 'bg-[#007bff]/20', border: 'border-[#007bff]/50', tColor: 'text-[#007bff]' },
                                  { label: 'Costo de Ventas (COGS)', val: `- ${kpiValues.ctCogs}`, pct: '40%', w: '40%', color: 'bg-red-500/20', border: 'border-red-500/50', tColor: 'text-red-500' },
                                  { label: 'Margen Bruto', val: `= ${kpiValues.ctMargenBruto}`, pct: '60%', w: '60%', color: 'bg-green-500/20', border: 'border-green-500/50', tColor: 'text-green-500' },
                                  { label: 'Gastos Operativos (OPEX)', val: `- ${kpiValues.ctOpex}`, pct: '30%', w: '30%', color: 'bg-yellow-500/20', border: 'border-yellow-500/50', tColor: 'text-yellow-500' },
                                  { label: 'EBITDA', val: `= ${kpiValues.ctEbitda}`, pct: '30%', w: '30%', color: 'bg-purple-500/20', border: 'border-purple-500/50', tColor: 'text-purple-500' },
                                  { label: 'Utilidad Neta', val: `= ${kpiValues.ctUtilidadNeta}`, pct: '20%', w: '20%', color: 'bg-emerald-500/20', border: 'border-emerald-500/50', tColor: 'text-emerald-500' },
                                ].map((item, i) => (
                                  <div key={i} className="relative overflow-hidden bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 flex justify-between items-center z-0">
                                    <div className={`absolute top-0 left-0 bottom-0 ${item.color} border-r ${item.border} -z-10 transition-all duration-1000`} style={{ width: item.w }}></div>
                                    <span className="text-xs font-medium text-white">{item.label}</span>
                                    <div className="text-right">
                                      <span className={`text-sm font-mono font-bold ${item.tColor}`}>{item.val}</span>
                                      <span className="text-[10px] text-zinc-500 ml-2">({item.pct})</span>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Margen bruto estable al 60%. OPEX se redujo 3% vs Q1 gracias a automatización en marketing. Utilidad neta proyectada para cierre anual: $24.5M (+11% YoY).</p>
                              </div>
                            </>
                          )}

                          {/* 3. Balance General */}
                          {mod.name === 'Balance General' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Balance General Consolidado</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Activos vs Pasivo + Patrimonio • Corte: 30 Abr 2026</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Balance General' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Balance General')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '140ms' }}>
                                <button onClick={() => openEditEntry('KPI: Balance General', 0, { ctActivos: kpiValues.ctActivos, ctPasivos: kpiValues.ctPasivos, ctPatrimonio: kpiValues.ctPatrimonio, ctCapitalTrabajo: kpiValues.ctCapitalTrabajo })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "TOTAL ACTIVOS", value: kpiValues.ctActivos, sub: "+5% vs Q4", subColor: "text-green-400" },
                                  { label: "PASIVO TOTAL", value: kpiValues.ctPasivos, sub: "50% del activo", subColor: "text-zinc-400" },
                                  { label: "PATRIMONIO NETO", value: kpiValues.ctPatrimonio, sub: "Ratio: 1.0x", subColor: "text-[#007bff]" },
                                  { label: "CAPITAL DE TRABAJO", value: kpiValues.ctCapitalTrabajo, sub: "Saludable", subColor: "text-green-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`grid grid-cols-2 gap-6 h-56 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <div className="flex flex-col justify-end h-full space-y-1">
                                  <div className="w-full bg-[#007bff]/40 border border-[#007bff]/50 rounded-t-lg flex items-center justify-center" style={{ height: '35%' }}>
                                    <span className="text-[11px] font-medium text-white">Corrientes $3.5M</span>
                                  </div>
                                  <div className="w-full bg-[#007bff]/20 border border-[#007bff]/30 rounded-b-lg flex items-center justify-center" style={{ height: '65%' }}>
                                    <span className="text-[11px] font-medium text-white">No Corrientes $6.5M</span>
                                  </div>
                                  <p className="text-center text-[10px] text-zinc-500 uppercase mt-1">Activos</p>
                                </div>
                                <div className="flex flex-col justify-end h-full space-y-1">
                                  <div className="w-full bg-red-500/40 border border-red-500/50 rounded-t-lg flex items-center justify-center" style={{ height: '20%' }}>
                                    <span className="text-[11px] font-medium text-white">CP $2M</span>
                                  </div>
                                  <div className="w-full bg-red-500/20 border border-red-500/30 flex items-center justify-center" style={{ height: '30%' }}>
                                    <span className="text-[11px] font-medium text-white">LP $3M</span>
                                  </div>
                                  <div className="w-full bg-emerald-500/30 border border-emerald-500/50 rounded-b-lg flex items-center justify-center" style={{ height: '50%' }}>
                                    <span className="text-[11px] font-medium text-white">Patrimonio $5M</span>
                                  </div>
                                  <p className="text-center text-[10px] text-zinc-500 uppercase mt-1">Pasivo + Capital</p>
                                </div>
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Estructura sólida con patrimonio al 50%. Activos corrientes cubren 1.75x el pasivo a corto plazo. Se recomienda evaluar inversión del excedente de caja en instrumentos de rendimiento.</p>
                              </div>
                            </>
                          )}

                          {/* 4. Flujo de Caja */}
                          {mod.name === 'Flujo de Caja' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Flujo de Caja — Free Cash Flow</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Cash flow operativo • Inversión • Financiero • Proyección 30 días</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Flujo de Caja' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Flujo de Caja')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '140ms' }}>
                                <button onClick={() => openEditEntry('KPI: Flujo de Caja', 0, { ctFlujoOp: kpiValues.ctFlujoOp, ctFlujoInversion: kpiValues.ctFlujoInversion, ctFlujoFinanciero: kpiValues.ctFlujoFinanciero })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "FLUJO OPERATIVO", value: kpiValues.ctFlujoOp, sub: "Principal fuente", subColor: "text-green-400" },
                                  { label: "FLUJO INVERSIÓN", value: kpiValues.ctFlujoInversion, sub: "CAPEX controlado", subColor: "text-red-400" },
                                  { label: "FLUJO FINANCIERO", value: kpiValues.ctFlujoFinanciero, sub: "Pago de deuda", subColor: "text-yellow-400" },
                                  { label: "VARIACIÓN NETA", value: "+$300k", sub: "Cover ratio 2.5x", subColor: "text-[#007bff]" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Visual waterfall */}
                              <div className={`space-y-2.5 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {[
                                  { label: 'Flujo Operativo (CFO)', val: '+$500k', w: '70%', color: 'bg-green-500/20 border-green-500/50', tColor: 'text-green-400' },
                                  { label: 'Flujo Inversión (CFI)', val: '-$150k', w: '21%', color: 'bg-red-500/20 border-red-500/50', tColor: 'text-red-400' },
                                  { label: 'Flujo Financiero (CFF)', val: '-$50k', w: '7%', color: 'bg-yellow-500/20 border-yellow-500/50', tColor: 'text-yellow-400' },
                                  { label: 'Variación Neta Caja', val: '+$300k', w: '42%', color: 'bg-[#007bff]/20 border-[#007bff]/50', tColor: 'text-[#007bff]' },
                                ].map((flow, i) => (
                                  <div key={i} className={`relative overflow-hidden bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 flex justify-between items-center z-0`}>
                                    <div className={`absolute top-0 left-0 bottom-0 ${flow.color} border-r -z-10`} style={{ width: flow.w }}></div>
                                    <span className="text-xs font-medium text-white">{flow.label}</span>
                                    <span className={`text-sm font-mono font-bold ${flow.tColor}`}>{flow.val}</span>
                                  </div>
                                ))}
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Liquidez a 30 días: óptima (cover ratio 2.5x). El excedente de $300k permite inversión en instrumentos de corto plazo. Alerta: proyección Q3 muestra CAPEX elevado por renovación tecnológica.</p>
                              </div>
                            </>
                          )}

                          {/* 5. Análisis de Variaciones */}
                          {mod.name === 'Análisis de Variaciones' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Real vs. Presupuesto — Variaciones</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Desviaciones significativas • Análisis de causa raíz automatizado</p>
                                </div>
                                <button onClick={() => openDataEntry('Análisis de Variaciones')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                              </div>

                              <div className={`space-y-3 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { name: 'Ventas Netas', real: '$10.8M', budget: '$10M', var: '+8%', positive: true },
                                  { name: 'Costos Laborales', real: '$3.15M', budget: '$3M', var: '-5%', positive: false },
                                  { name: 'Gastos Marketing', real: '$1.12M', budget: '$1M', var: '-12%', positive: false },
                                  { name: 'Utilidad Operativa', real: '$3.45M', budget: '$3M', var: '+15%', positive: true },
                                  { name: 'Gastos Administrativos', real: '$780k', budget: '$800k', var: '+2.5%', positive: true },
                                  { name: 'Impuestos', real: '$690k', budget: '$700k', var: '+1.4%', positive: true },
                                ].map((item, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 flex items-center justify-between">
                                    <div className="flex-1">
                                      <span className="text-xs font-medium text-white">{item.name}</span>
                                      <div className="flex items-center space-x-3 mt-1">
                                        <span className="text-[10px] text-zinc-500">Real: <span className="text-zinc-300">{item.real}</span></span>
                                        <span className="text-[10px] text-zinc-500">Ppto: <span className="text-zinc-300">{item.budget}</span></span>
                                      </div>
                                    </div>
                                    <span className={`text-sm font-mono font-bold px-3 py-1 rounded-lg ${item.positive ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'}`}>
                                      {item.var}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Ventas superan presupuesto en +8% — impulso de campañas Q2. Marketing excede -12% por inversión en leads de alto ticket (ROI positivo a 60 días). Costos laborales se ajustarán con automatización en Q3.</p>
                              </div>
                            </>
                          )}

                          {/* 6. Indicadores Financieros */}
                          {mod.name === 'Indicadores Financieros' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Ratios Clave del Negocio</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Liquidez • Apalancamiento • Rentabilidad • Eficiencia operativa</p>
                                </div>
                                <button onClick={() => openDataEntry('Indicadores Financieros')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-3 gap-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { name: 'Liquidez Corriente', val: '1.8x', target: 'Meta: >1.5x', pct: 75, color: 'text-[#007bff]', bar: 'bg-[#007bff]', status: 'Saludable' },
                                  { name: 'Apalancamiento', val: '45%', target: 'Meta: <50%', pct: 45, color: 'text-green-400', bar: 'bg-green-500', status: 'Óptimo' },
                                  { name: 'ROE', val: '22%', target: 'Meta: >15%', pct: 80, color: 'text-purple-400', bar: 'bg-purple-500', status: 'Excelente' },
                                  { name: 'ROA', val: '12%', target: 'Meta: >8%', pct: 60, color: 'text-emerald-400', bar: 'bg-emerald-500', status: 'Bueno' },
                                  { name: 'Margen Neto', val: '20%', target: 'Meta: >15%', pct: 70, color: 'text-cyan-400', bar: 'bg-cyan-500', status: 'Sólido' },
                                  { name: 'Cobertura Deuda', val: '4.2x', target: 'Meta: >3.0x', pct: 85, color: 'text-yellow-400', bar: 'bg-yellow-500', status: 'Seguro' },
                                ].map((ratio, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs text-zinc-400">{ratio.name}</span>
                                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${ratio.color} bg-black border-current/20`}>{ratio.status}</span>
                                    </div>
                                    <p className={`text-2xl font-semibold ${ratio.color} mt-1`}>{ratio.val}</p>
                                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-2 overflow-hidden">
                                      <div className={`h-full rounded-full ${ratio.bar}`} style={{ width: `${ratio.pct}%` }} />
                                    </div>
                                    <p className="text-[10px] text-zinc-500 mt-1.5">{ratio.target}</p>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {/* 7. Cartera y Cuentas por Cobrar */}
                          {mod.name === 'Cartera y CxC' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Aging Analysis — Cartera y CxC</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Antigüedad de saldos • Gestión de cobranza • Provisiones</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Cartera y CxC')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <span className="text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2.5 py-1 rounded-lg font-medium">DSO: 45 Días</span>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '140ms' }}>
                                {[
                                  { label: "CARTERA TOTAL", value: "$3.65M", sub: "100% de CxC", subColor: "text-zinc-400" },
                                  { label: "AL CORRIENTE", value: "$2.5M", sub: "68% del total", subColor: "text-green-400" },
                                  { label: "VENCIDA 1-60D", value: "$1.1M", sub: "30% — seguimiento", subColor: "text-yellow-400" },
                                  { label: "RIESGO +90D", value: "$50k", sub: "1.4% — provisionar", subColor: "text-red-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`flex items-end h-36 space-x-3 bg-zinc-950 border border-zinc-800 rounded-xl p-4 pb-2 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {[
                                  { label: 'Al corriente', val: '$2.5M', h: '90%', color: 'bg-green-500' },
                                  { label: '1-30 días', val: '$800k', h: '40%', color: 'bg-yellow-500' },
                                  { label: '31-60 días', val: '$300k', h: '20%', color: 'bg-orange-500' },
                                  { label: '+90 días', val: '$50k', h: '8%', color: 'bg-red-500' },
                                ].map((bar, i) => (
                                  <div key={i} className="flex-1 flex flex-col items-center group">
                                    <p className="text-[10px] text-white font-mono mb-1 opacity-70">{bar.val}</p>
                                    <div className={`w-full max-w-[48px] rounded-t ${bar.color} transition-all duration-700`} style={{ height: bar.h }}></div>
                                    <span className="text-[9px] text-zinc-500 mt-2 text-center">{bar.label}</span>
                                  </div>
                                ))}
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">DSO de 45d supera meta (30d). Top 3 clientes concentran 60% de cartera vencida. Recomendación: implementar descuento por pronto pago (2/10 net 30) y escalar cobranza de cuentas +60d.</p>
                              </div>
                            </>
                          )}

                          {/* 8. Deuda y Estructura de Capital */}
                          {mod.name === 'Deuda y Capital' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Deuda y Estructura de Capital</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Covenant tracking • WACC • Perfil de vencimientos</p>
                                </div>
                                <button onClick={() => openDataEntry('Deuda y Capital')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                              </div>

                              <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {/* Covenants */}
                                <div className="bg-zinc-950 p-5 border border-zinc-800 rounded-xl">
                                  <h5 className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium mb-4">Cumplimiento Covenants Bancarios</h5>
                                  <div className="space-y-3">
                                    {[
                                      { rule: 'Deuda / EBITDA < 2.5x', val: '1.8x', ok: true },
                                      { rule: 'Cobertura Intereses > 3.0x', val: '4.2x', ok: true },
                                      { rule: 'Ratio Corriente > 1.2x', val: '1.5x', ok: true },
                                    ].map((c, ci) => (
                                      <div key={ci} className="flex items-center justify-between text-xs bg-black/40 border border-zinc-800/50 rounded-lg p-3">
                                        <span className="text-zinc-300">{c.rule}</span>
                                        <span className={`font-mono font-bold ${c.ok ? 'text-green-400' : 'text-red-400'}`}>{c.val}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <p className="text-[10px] text-green-400 mt-3 uppercase font-medium">✓ Todos los covenants cumplidos</p>
                                </div>

                                {/* WACC */}
                                <div className="bg-zinc-950 p-5 border border-zinc-800 rounded-xl flex flex-col justify-center items-center text-center">
                                  <p className="text-[11px] text-zinc-400 uppercase mb-3">Costo Promedio Ponderado (WACC)</p>
                                  <p className="text-4xl font-light text-[#007bff]">{kpiValues.ctWacc}</p>
                                  <div className="w-full mt-4 flex h-3 rounded-full overflow-hidden">
                                    <div className="bg-[#007bff] h-full" style={{ width: '30%' }}></div>
                                    <div className="bg-purple-500 h-full" style={{ width: '70%' }}></div>
                                  </div>
                                  <div className="flex justify-between w-full text-[9px] text-zinc-500 mt-1.5 uppercase">
                                    <span>Corto Plazo (30%)</span>
                                    <span>Largo Plazo (70%)</span>
                                  </div>
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '280ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Estructura de deuda saludable (70% LP). Oportunidad de refinanciamiento del tramo CP a mejor tasa (TIIE -20bp). Próximo vencimiento significativo: Ago 2026 ($800k).</p>
                              </div>
                            </>
                          )}

                          {/* 9. Proyecciones y Forecast */}
                          {mod.name === 'Proyecciones y Forecast' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Rolling Forecast — 3 Escenarios</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Modelado Q3-Q4 2026 • Actualización automática mensual</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Proyecciones y Forecast')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <div className="flex space-x-3 text-[10px] uppercase font-medium">
                                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>Optimista</span>
                                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-[#007bff] mr-1"></span>Base</span>
                                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>Pesimista</span>
                                  </div>
                                </div>
                              </div>

                              <div className={`grid grid-cols-3 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '140ms' }}>
                                {[
                                  { label: "OPTIMISTA", value: "$32M", sub: "Ingresos anuales", subColor: "text-green-400" },
                                  { label: "BASE", value: "$28M", sub: "Ingresos anuales", subColor: "text-[#007bff]" },
                                  { label: "PESIMISTA", value: "$22M", sub: "Ingresos anuales", subColor: "text-red-400" },
                                ].map((kpi, ki) => (
                                  <div key={ki} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">{kpi.label}</p>
                                    <p className="text-2xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-zinc-950 border border-zinc-800 rounded-xl p-4 h-44 relative ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                                  <line x1="0" y1="10" x2="100" y2="10" stroke="#27272a" strokeWidth="0.3" />
                                  <line x1="0" y1="20" x2="100" y2="20" stroke="#27272a" strokeWidth="0.3" />
                                  <line x1="0" y1="30" x2="100" y2="30" stroke="#27272a" strokeWidth="0.3" />
                                  <path d="M0 35 Q 25 30, 50 15 T 100 5" fill="none" stroke="#22c55e" strokeWidth="1.5" />
                                  <path d="M0 35 Q 25 32, 50 20 T 100 15" fill="none" stroke="#007bff" strokeWidth="1.5" />
                                  <path d="M0 35 Q 25 35, 50 28 T 100 35" fill="none" stroke="#ef4444" strokeWidth="1.5" />
                                </svg>
                                <div className="absolute bottom-2 left-4 right-4 flex justify-between text-[9px] text-zinc-600 uppercase">
                                  <span>May</span><span>Jun</span><span>Jul</span><span>Ago</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
                                </div>
                              </div>

                              <div className={`mt-4 bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[11px] text-[#007bff] uppercase tracking-wider font-medium flex items-center space-x-1.5 mb-1"><Sparkles size={12} /><span>Asistente IA</span></p>
                                <p className="text-xs text-zinc-300 leading-relaxed">Escenario base proyecta $28M anuales (+11% YoY). Variables clave: tipo de cambio MXN/USD, cierre de 3 leads de alto ticket en Q3, y control de OPEX bajo automatización. Probabilidad de escenario optimista: 35%.</p>
                              </div>
                            </>
                          )}

                          {/* 10. Notas y Comentarios de Gestión */}
                          {mod.name === 'Notas de Gestión' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Bitácora Directiva — CFO Comments</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Decisiones ejecutivas • Notas de cierre • Oportunidades detectadas</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Notas de Gestión')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Agregar Nota</button>
                                </div>
                              </div>

                              <div className={`space-y-3 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { date: "Hoy, 09:00 AM", title: "Cierre Contable Finalizado", text: "El P&L refleja una reducción del 3% en OPEX gracias a la automatización de Asistente IA en marketing.", icon: Brain, color: "text-green-400", bgColor: "bg-green-500/10 border-green-500/20" },
                                  { date: "Ayer, 16:30 PM", title: "Decisión: Cobertura Cambiaria", text: "Se aprobó asegurar el tipo de cambio para las compras de hardware del próximo trimestre debido a la volatilidad del MXN.", icon: Globe, color: "text-[#007bff]", bgColor: "bg-[#007bff]/10 border-[#007bff]/20" },
                                  { date: "Hace 2 días", title: "Oportunidad de Inversión", text: "Excedente de caja de $300k se moverá a un fondo de liquidez a la vista generando un 10% anualizado.", icon: Zap, color: "text-yellow-400", bgColor: "bg-yellow-500/10 border-yellow-500/20" },
                                ].map((note, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 transition-colors">
                                    <div className="flex items-start space-x-3">
                                      <div className={`p-2.5 rounded-lg border shrink-0 ${note.bgColor} ${note.color}`}>
                                        <note.icon size={16} />
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                          <h5 className="text-sm font-medium text-white">{note.title}</h5>
                                          <time className="text-[10px] text-zinc-500">{note.date}</time>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">{note.text}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* SECTOR MARKETING: 8 MÓDULOS */}
                          {/* ========================================= */}

                          {/* 1. Dashboard de Campañas */}
                          {mod.name === 'Dashboard de Campañas' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Centro de Campañas — Overview</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Todas las plataformas • Presupuesto consolidado • IA predictiva</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Dashboard de Campañas' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Dashboard de Campañas')} className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Nueva Campaña</span></button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Campañas', 0, { mkInversion: kpiValues.mkInversion, mkLeads: kpiValues.mkLeads, mkCpa: kpiValues.mkCpa, mkRoas: kpiValues.mkRoas })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "INVERSIÓN TOTAL", value: kpiValues.mkInversion, sub: "57% ejecutado", subColor: "text-[#007bff]" },
                                  { label: "LEADS GENERADOS", value: kpiValues.mkLeads, sub: "+23% vs Q1", subColor: "text-green-400" },
                                  { label: "CPA PROMEDIO", value: kpiValues.mkCpa, sub: "-12% vs mes ant.", subColor: "text-green-400" },
                                  { label: "ROAS GLOBAL", value: kpiValues.mkRoas, sub: "Meta: 5.0x ✓", subColor: "text-green-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {campaignsData.map((c, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 transition-colors">
                                    <div className="flex items-center justify-between mb-3">
                                      <div>
                                        <h5 className="text-sm font-medium text-white">{c.name}</h5>
                                        <p className="text-[11px] text-zinc-500 mt-0.5">{c.platform} • {c.type} • {c.audience}</p>
                                      </div>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${c.status === 'Activa' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-zinc-700/30 text-zinc-400 border border-zinc-700'}`}>{c.status}</span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-2 mb-3">
                                      <div><p className="text-[10px] text-zinc-600">Impresiones</p><p className="text-xs text-white font-medium">{(c.impressions/1000000).toFixed(1)}M</p></div>
                                      <div><p className="text-[10px] text-zinc-600">Clicks</p><p className="text-xs text-white font-medium">{(c.clicks/1000).toFixed(1)}k</p></div>
                                      <div><p className="text-[10px] text-zinc-600">CTR</p><p className="text-xs text-white font-medium">{c.ctr}%</p></div>
                                      <div><p className="text-[10px] text-zinc-600">Conversiones</p><p className="text-xs text-white font-medium">{c.conversions}</p></div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <div className="flex-1 mr-4">
                                        <div className="flex items-center justify-between text-[10px] text-zinc-500 mb-1">
                                          <span>Presupuesto: ${(c.spent/1000).toFixed(0)}k / ${(c.budget/1000).toFixed(0)}k</span>
                                          <span className={c.pacing > 100 ? 'text-yellow-400' : 'text-green-400'}>{c.pacing}% pacing</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                          <div className={`h-full rounded-full ${c.pacing > 100 ? 'bg-yellow-500' : 'bg-[#007bff]'}`} style={{ width: `${Math.min((c.spent/c.budget)*100, 100)}%` }} />
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <p className="text-[10px] text-zinc-600">CPA</p>
                                        <p className="text-sm font-semibold text-white">${c.cpa}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">Portafolio de campañas saludable. Retargeting (CPA $312) es 31% más eficiente que Awareness — considerar rebalanceo 70/30 hacia conversión. Proyección Q2: 28 clientes cerrados de 409 leads (6.8% conv. rate).</p>
                              </div>
                            </>
                          )}

                          {/* 2. Performance Ads */}
                          {mod.name === 'Performance Ads' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Performance Ads — Paid Media</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Google Ads • Meta Ads • LinkedIn Ads • Optimización por IA</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Performance Ads' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Performance Ads')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Ver en Plataforma</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Performance Ads', 0, { mkGastoAds: kpiValues.mkGastoAds, mkImpresiones: kpiValues.mkImpresiones })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "GASTO TOTAL ADS", value: kpiValues.mkGastoAds, sub: "3 plataformas activas", subColor: "text-zinc-400" },
                                  { label: "IMPRESIONES", value: kpiValues.mkImpresiones, sub: "+18% vs mes anterior", subColor: "text-green-400" },
                                  { label: "CTR PROMEDIO", value: "2.0%", sub: "Benchmark: 1.2%", subColor: "text-green-400" },
                                  { label: "CONVERSIONES", value: "409", sub: "CPA: $456 promedio", subColor: "text-[#007bff]" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Rendimiento por Plataforma</p>
                                {[
                                  { platform: "Google Ads", spend: "$85k", impressions: "960k", clicks: "28.8k", ctr: "3.0%", cpa: "$312", roas: "8.0x", color: "bg-blue-500", status: "Top performer" },
                                  { platform: "Meta Ads", spend: "$120k", impressions: "2.84M", clicks: "42.6k", ctr: "1.5%", cpa: "$456", roas: "4.5x", color: "bg-purple-500", status: "Optimizando" },
                                  { platform: "LinkedIn Ads", spend: "$45k", impressions: "380k", clicks: "5.7k", ctr: "1.5%", cpa: "$810", roas: "6.0x", color: "bg-cyan-500", status: "Alta calidad" },
                                ].map((p, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <div className="flex items-center space-x-2">
                                        <div className={`w-2 h-2 rounded-full ${p.color}`} />
                                        <span className="text-sm font-medium text-white">{p.platform}</span>
                                      </div>
                                      <span className="text-[10px] text-zinc-500">{p.status}</span>
                                    </div>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                                      {[
                                        { label: "Gasto", val: p.spend },
                                        { label: "Impresiones", val: p.impressions },
                                        { label: "Clicks", val: p.clicks },
                                        { label: "CTR", val: p.ctr },
                                        { label: "CPA", val: p.cpa },
                                        { label: "ROAS", val: p.roas },
                                      ].map((m, j) => (
                                        <div key={j}><p className="text-[10px] text-zinc-600">{m.label}</p><p className="text-xs text-white font-medium">{m.val}</p></div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">Google Ads lidera en eficiencia (ROAS 8.0x, CPA $312). Meta Ads tiene el mayor volumen pero CPA 46% más alto — A/B test de creativos en curso. LinkedIn Ads justifica CPA premium: 80% de leads son MQL vs 62% en Meta.</p>
                              </div>
                            </>
                          )}

                          {/* 3. SEO & Orgánico */}
                          {mod.name === 'SEO & Orgánico' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">SEO & Tráfico Orgánico</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Keywords • Domain Authority • Backlinks • Top Pages</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('SEO & Orgánico')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Search Console</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "TRÁFICO ORGÁNICO", value: "18.2k", sub: "+14.5% mensual", subColor: "text-green-400" },
                                  { label: "DOMAIN AUTHORITY", value: "42", sub: "+3 pts Q2", subColor: "text-green-400" },
                                  { label: "KEYWORDS TOP 10", value: "128", sub: "+22 nuevas", subColor: "text-green-400" },
                                  { label: "BACKLINKS", value: "890", sub: "+45 este mes", subColor: "text-[#007bff]" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Top Keywords — Posicionamiento <span className="text-zinc-600 normal-case">(click para detalles)</span></p>
                                <div className="space-y-2">
                                  {seoData.topKeywords.map((kw, i) => {
                                    const isSeoExpanded = expandedSeoIndex === i;
                                    return (
                                      <div key={i} className={`bg-zinc-950 border rounded-xl overflow-hidden transition-all duration-[830ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isSeoExpanded ? 'border-[#007bff]/30' : 'border-zinc-800 hover:border-zinc-700'}`} onClick={() => setExpandedSeoIndex(isSeoExpanded ? null : i)}>
                                        <div className="p-3 flex items-center justify-between">
                                          <div className="flex items-center space-x-3">
                                            <span className={`text-xs font-bold w-6 text-center ${kw.position <= 3 ? 'text-green-400' : kw.position <= 5 ? 'text-yellow-400' : 'text-zinc-400'}`}>#{kw.position}</span>
                                            <span className="text-xs text-white">{kw.keyword}</span>
                                            {kw.featured && <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-1.5 py-0.5 rounded-full">Featured</span>}
                                          </div>
                                          <div className="flex items-center space-x-4">
                                            <span className="text-[10px] text-zinc-500">{kw.volume.toLocaleString()} búsq/mes</span>
                                            <span className={`text-[10px] font-medium ${kw.change > 0 ? 'text-green-400' : kw.change < 0 ? 'text-red-400' : 'text-zinc-500'}`}>
                                              {kw.change > 0 ? `↑${kw.change}` : kw.change < 0 ? `↓${Math.abs(kw.change)}` : '—'}
                                            </span>
                                            <ChevronDown size={12} className={`text-zinc-500 transition-transform duration-300 ${isSeoExpanded ? 'rotate-180' : ''}`} />
                                          </div>
                                        </div>
                                        <div className={`transition-all duration-[830ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isSeoExpanded ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
                                          <div className="px-3 pb-3 pt-1 border-t border-zinc-800/50">
                                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                                              <div><p className="text-[9px] text-zinc-600 uppercase">Dificultad</p><p className="text-xs text-white font-medium">{kw.difficulty}%</p></div>
                                              <div><p className="text-[9px] text-zinc-600 uppercase">CPC</p><p className="text-xs text-white font-medium">${kw.cpc}</p></div>
                                              <div><p className="text-[9px] text-zinc-600 uppercase">Intent</p><p className="text-xs text-[#007bff] font-medium">{kw.intent}</p></div>
                                              <div><p className="text-[9px] text-zinc-600 uppercase">Impresiones</p><p className="text-xs text-white font-medium">{kw.impressions.toLocaleString()}</p></div>
                                              <div><p className="text-[9px] text-zinc-600 uppercase">Clicks</p><p className="text-xs text-white font-medium">{kw.clicks.toLocaleString()}</p></div>
                                              <div><p className="text-[9px] text-zinc-600 uppercase">CTR</p><p className="text-xs text-green-400 font-medium">{kw.ctr}%</p></div>
                                            </div>
                                            <p className="text-[10px] text-zinc-500 mt-2">Landing: <span className="text-zinc-300">{kw.landingPage}</span></p>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Top Pages por Conversión</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {seoData.topPages.map((pg, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                                      <p className="text-[11px] text-[#007bff] font-medium truncate">{pg.page}</p>
                                      <p className="text-lg font-semibold text-white mt-1">{pg.visits.toLocaleString()}</p>
                                      <p className="text-[10px] text-zinc-500">Conv. rate: <span className="text-green-400">{pg.convRate}%</span></p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '380ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{seoData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 4. Redes Sociales */}
                          {mod.name === 'Redes Sociales' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Social Media Analytics</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Todas las plataformas • Engagement • Share of Voice</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Redes Sociales')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Programar Post</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "SEGUIDORES TOTAL", value: "28.4k", sub: `+${socialData.overview.followersGrowth}% mensual`, subColor: "text-green-400" },
                                  { label: "ENGAGEMENT RATE", value: `${socialData.overview.engagementRate}%`, sub: "Benchmark: 3.2%", subColor: "text-green-400" },
                                  { label: "PUBLICACIONES", value: socialData.overview.totalPosts, sub: "Este mes", subColor: "text-zinc-400" },
                                  { label: "SHARE OF VOICE", value: `${socialData.overview.shareOfVoice}%`, sub: "En sector enterprise", subColor: "text-[#007bff]" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {socialData.platforms.map((pl, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <div className="flex items-center space-x-2">
                                        <div className={`p-1.5 rounded-lg ${pl.bgColor}`}>
                                          <Globe size={14} className={pl.color} />
                                        </div>
                                        <span className="text-sm font-medium text-white">{pl.name}</span>
                                      </div>
                                      <span className="text-[10px] text-green-400">+{pl.growth}%</span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-3">
                                      <div><p className="text-[10px] text-zinc-600">Seguidores</p><p className="text-xs text-white font-medium">{(pl.followers/1000).toFixed(1)}k</p></div>
                                      <div><p className="text-[10px] text-zinc-600">Engagement</p><p className="text-xs text-white font-medium">{pl.engagement}%</p></div>
                                      <div><p className="text-[10px] text-zinc-600">Posts</p><p className="text-xs text-white font-medium">{pl.posts}</p></div>
                                      <div><p className="text-[10px] text-zinc-600">Best Time</p><p className="text-xs text-white font-medium">{pl.bestTime}</p></div>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                      <p className="text-[10px] text-zinc-500">Top: <span className="text-zinc-300">{pl.topContent}</span></p>
                                      <p className="text-[10px] text-zinc-500">Campaña: <span className="text-zinc-300">{pl.campaignDuration}</span> <span className="text-[#007bff]">({pl.daysLeft}d restantes)</span></p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{socialData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 5. Email Marketing */}
                          {mod.name === 'Email Marketing' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Email Marketing & Automations</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Campañas • Secuencias automatizadas • Métricas de deliverability</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Email Marketing')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Crear Campaña</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "OPEN RATE", value: `${emailData.overview.openRate}%`, sub: "Benchmark: 22%", subColor: "text-green-400" },
                                  { label: "CLICK RATE", value: `${emailData.overview.clickRate}%`, sub: "Benchmark: 3.5%", subColor: "text-green-400" },
                                  { label: "LISTA ACTIVA", value: `${(emailData.overview.listSize/1000).toFixed(1)}k`, sub: `+${emailData.overview.listGrowth}% mensual`, subColor: "text-green-400" },
                                  { label: "DELIVERABILITY", value: `${emailData.overview.deliverability}%`, sub: "Unsub: 0.3%", subColor: "text-zinc-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Campañas Recientes</p>
                                <div className="space-y-2">
                                  {emailData.campaigns.map((ec, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-center justify-between">
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs text-white font-medium truncate">{ec.name}</p>
                                        <p className="text-[10px] text-zinc-500">{ec.date} • {ec.sent.toLocaleString()} enviados</p>
                                      </div>
                                      <div className="flex items-center space-x-4 shrink-0 ml-3">
                                        <div className="text-center"><p className="text-[10px] text-zinc-600">Opens</p><p className="text-xs text-white font-medium">{ec.opens.toLocaleString()}</p></div>
                                        <div className="text-center"><p className="text-[10px] text-zinc-600">CTR</p><p className="text-xs text-green-400 font-medium">{ec.ctr}%</p></div>
                                        <div className="text-center"><p className="text-[10px] text-zinc-600">Unsubs</p><p className={`text-xs font-medium ${ec.unsubs > 15 ? 'text-red-400' : ec.unsubs > 0 ? 'text-yellow-400' : 'text-zinc-500'}`}>{ec.unsubs}</p></div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${ec.status === 'Automatizado' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-zinc-700/30 text-zinc-400 border border-zinc-700'}`}>{ec.status}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Automatizaciones Activas</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  {emailData.automations.map((auto, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                      <div className="flex items-center space-x-1.5 mb-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                        <p className="text-[11px] text-white font-medium">{auto.name}</p>
                                      </div>
                                      <p className="text-lg font-semibold text-white">{auto.convRate}%</p>
                                      <p className="text-[10px] text-zinc-500">conv. rate • {auto.enrolled} inscritos</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '380ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{emailData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 6. Generación de Leads */}
                          {mod.name === 'Generación de Leads' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Funnel de Generación de Leads</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Visitante → Lead → MQL → SQL → Oportunidad → Cliente</p>
                                </div>
                                <button onClick={() => openDataEntry('Generación de Leads')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <div className="space-y-2">
                                  {leadFunnelData.stages.map((stage, i) => {
                                    const maxVal = leadFunnelData.stages[0].value;
                                    const widthPct = Math.max((stage.value / maxVal) * 100, 8);
                                    return (
                                      <div key={i} className="flex items-center space-x-3">
                                        <div className="w-28 shrink-0 text-right">
                                          <p className="text-[11px] text-zinc-400">{stage.name}</p>
                                        </div>
                                        <div className="flex-1 relative">
                                          <div className={`h-8 rounded-lg ${stage.color} flex items-center justify-end pr-3 transition-all`} style={{ width: `${widthPct}%` }}>
                                            <span className="text-[11px] font-semibold text-white">{stage.value.toLocaleString()}</span>
                                          </div>
                                        </div>
                                        {stage.convRate && (
                                          <span className="text-[10px] text-zinc-500 w-12 shrink-0">{stage.convRate}</span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase">Velocidad del Funnel</p>
                                  <p className="text-2xl font-semibold text-white mt-1">{leadFunnelData.velocity.avgDays}d</p>
                                  <p className="text-[11px] text-green-400">Lead → Cliente • {leadFunnelData.velocity.trend}% vs mes ant.</p>
                                </div>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <p className="text-[10px] text-zinc-500 uppercase">Conv. Rate Global</p>
                                  <p className="text-2xl font-semibold text-white mt-1">2.47%</p>
                                  <p className="text-[11px] text-[#007bff]">890 leads → 22 clientes</p>
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Leads por Fuente</p>
                                <div className="space-y-2">
                                  {leadFunnelData.sources.map((src, i) => (
                                    <div key={i} className="flex items-center space-x-3">
                                      <span className="text-xs text-zinc-300 w-24 shrink-0">{src.name}</span>
                                      <div className="flex-1 h-5 bg-zinc-900 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#007bff] rounded-full flex items-center justify-end pr-2" style={{ width: `${src.pct}%` }}>
                                          <span className="text-[9px] text-white font-medium">{src.leads}</span>
                                        </div>
                                      </div>
                                      <span className="text-[10px] text-zinc-500 w-16 shrink-0 text-right">{src.cpl > 0 ? `CPL $${src.cpl}` : 'Orgánico'}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '380ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{leadFunnelData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 7. Content & Branding */}
                          {mod.name === 'Content & Branding' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Content Hub & Branding</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Calendario editorial • Performance por asset • Pipeline de contenido</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Content & Branding')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Nuevo Contenido</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "ASSETS PUBLICADOS", value: "3", sub: "Este mes", subColor: "text-zinc-400" },
                                  { label: "EN PIPELINE", value: "3", sub: "Revisión + Diseño + Prog.", subColor: "text-yellow-400" },
                                  { label: "VIEWS TOTALES", value: "5.5k", sub: "+32% vs mes anterior", subColor: "text-green-400" },
                                  { label: "LEADS POR CONTENT", value: "65", sub: "Conv. rate: 1.2%", subColor: "text-[#007bff]" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-2 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {contentData.map((item, i) => {
                                  const statusColors = {
                                    'Publicado': 'bg-green-500/10 text-green-400 border-green-500/20',
                                    'En revisión': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
                                    'En diseño': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                                    'Programado': 'bg-[#007bff]/10 text-[#007bff] border-[#007bff]/20',
                                  };
                                  const typeIcons = { 'Blog Post': FileText, 'Case Study': Briefcase, 'Video': Eye, 'Whitepaper': FileText, 'Infografía': Layers, 'Webinar': Users };
                                  const TypeIcon = typeIcons[item.type] || FileText;
                                  return (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                                        <div className="p-2 bg-zinc-800 rounded-lg shrink-0"><TypeIcon size={14} className="text-zinc-400" /></div>
                                        <div className="min-w-0">
                                          <p className="text-xs text-white font-medium truncate">{item.title}</p>
                                          <p className="text-[10px] text-zinc-500">{item.type} • {item.author} • {item.date}</p>
                                          <p className="text-[10px] text-zinc-600 mt-0.5">📡 <span className="text-zinc-400">{item.platform}</span></p>
                                        </div>
                                      </div>
                                      <div className="flex items-center space-x-3 shrink-0 ml-3">
                                        {item.views > 0 && (
                                          <div className="text-center"><p className="text-[10px] text-zinc-600">Views</p><p className="text-xs text-white">{item.views.toLocaleString()}</p></div>
                                        )}
                                        {item.leads > 0 && (
                                          <div className="text-center"><p className="text-[10px] text-zinc-600">Leads</p><p className="text-xs text-green-400">{item.leads}</p></div>
                                        )}
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusColors[item.status] || 'bg-zinc-700/30 text-zinc-400 border-zinc-700'}`}>{item.status}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">El video Demo genera 6.5x más leads que blog posts. Caso de éxito tiene el mayor engagement (6.8%) — producir 2 más este trimestre. Whitepaper de IA en revisión debería incluir datos del ROI de automatización contable como gancho principal.</p>
                              </div>
                            </>
                          )}

                          {/* 8. ROI & Atribución */}
                          {mod.name === 'ROI & Atribución' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">ROI & Atribución Multi-Canal</h4>
                                  <p className="text-xs text-zinc-500 mt-1">ROAS por canal • LTV/CAC • Modelo de atribución • Channel mix</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('ROI & Atribución')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Exportar</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "ROAS GLOBAL", value: `${roiAttributionData.roas}x`, sub: "Meta: 5.0x ✓", subColor: "text-green-400" },
                                  { label: "CAC", value: `$${roiAttributionData.cac.toLocaleString()}`, sub: "Costo por cliente", subColor: "text-zinc-400" },
                                  { label: "LTV PROMEDIO", value: `$${(roiAttributionData.ltv/1000).toFixed(0)}k`, sub: "Lifetime value", subColor: "text-[#007bff]" },
                                  { label: "LTV / CAC", value: `${roiAttributionData.ltvCacRatio}x`, sub: "Meta: >3x ✓", subColor: "text-green-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Revenue por Canal — Atribución</p>
                                <div className="space-y-3">
                                  {roiAttributionData.channels.map((ch, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-2">
                                          <div className={`w-2.5 h-2.5 rounded-full ${ch.color}`} />
                                          <span className="text-sm font-medium text-white">{ch.name}</span>
                                        </div>
                                        <span className="text-xs text-green-400 font-medium">ROAS {ch.roas}x</span>
                                      </div>
                                      <div className="flex items-center space-x-3 mb-2">
                                        <div className="flex-1">
                                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${ch.color}`} style={{ width: `${ch.contribution}%` }} />
                                          </div>
                                        </div>
                                        <span className="text-[10px] text-zinc-400 w-8 text-right">{ch.contribution}%</span>
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] text-zinc-500">
                                        <span>Inversión: ${(ch.investment/1000).toFixed(0)}k</span>
                                        <span>Revenue: ${(ch.revenue/1000).toFixed(0)}k</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2">
                                  <Sparkles size={14} className="text-[#007bff]" />
                                  <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{roiAttributionData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* ========================================= */}
                          {/* SECTOR INFRAESTRUCTURA WEB: 7 MÓDULOS */}
                          {/* ========================================= */}

                          {/* 1. Activos Digitales */}
                          {mod.name === 'Activos Digitales' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Inventario de Activos Digitales</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Apps • APIs • Websites • Lighthouse scores • Tech stack</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Activos Digitales' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Activos Digitales')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Nuevo Activo</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Activos Web', 0, { iwActivos: kpiValues.iwActivos, iwUptime: kpiValues.iwUptime, iwRequests: kpiValues.iwRequests, iwErrores: kpiValues.iwErrores })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "ACTIVOS TOTALES", value: kpiValues.iwActivos, sub: "3 Prod + 1 Staging + 1 CMS", subColor: "text-zinc-400" },
                                  { label: "UPTIME PROMEDIO", value: kpiValues.iwUptime, sub: "Últimos 30 días", subColor: "text-green-400" },
                                  { label: "REQUESTS / 24H", value: kpiValues.iwRequests, sub: "Todos los activos", subColor: "text-[#007bff]" },
                                  { label: "ERRORES / 24H", value: kpiValues.iwErrores, sub: "0.019% error rate", subColor: "text-yellow-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {webAssetsData.map((asset, i) => {
                                  const isWebExp = expandedWebIndex === i;
                                  return (
                                    <div key={i} className={`bg-zinc-950 border rounded-xl overflow-hidden transition-all duration-[830ms] ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isWebExp ? 'border-[#007bff]/30' : 'border-zinc-800 hover:border-zinc-700'}`} onClick={() => setExpandedWebIndex(isWebExp ? null : i)}>
                                      <div className="p-4">
                                        <div className="flex items-center justify-between mb-2">
                                          <div className="flex items-center space-x-2">
                                            <div className={`w-2 h-2 rounded-full ${asset.status === 'Producción' ? 'bg-green-400' : 'bg-yellow-400'}`} />
                                            <h5 className="text-sm font-medium text-white">{asset.name}</h5>
                                          </div>
                                          <div className="flex items-center space-x-2">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${asset.status === 'Producción' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>{asset.status}</span>
                                            <ChevronDown size={12} className={`text-zinc-500 transition-transform duration-300 ${isWebExp ? 'rotate-180' : ''}`} />
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-4 text-[10px] text-zinc-500">
                                          <span>{asset.type}</span><span>•</span><span>{asset.framework}</span><span>•</span><span>v{asset.version}</span><span>•</span><span>{asset.loadTime}s load</span>
                                        </div>
                                        {asset.lighthouse.performance && (
                                          <div className="flex items-center space-x-3 mt-2">
                                            {[
                                              { label: "Perf", val: asset.lighthouse.performance },
                                              { label: "A11y", val: asset.lighthouse.accessibility },
                                              { label: "SEO", val: asset.lighthouse.seo },
                                              { label: "BP", val: asset.lighthouse.bestPractices },
                                            ].map((lh, j) => (
                                              <div key={j} className="flex items-center space-x-1">
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold ${lh.val >= 90 ? 'bg-green-500/20 text-green-400' : lh.val >= 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{lh.val}</div>
                                                <span className="text-[9px] text-zinc-600">{lh.label}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                      <div className={`transition-all duration-[830ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isWebExp ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <div className="px-4 pb-4 pt-1 border-t border-zinc-800/50">
                                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                                            <div><p className="text-[9px] text-zinc-600 uppercase">URL</p><p className="text-[11px] text-[#007bff]">{asset.url}</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">CDN</p><p className="text-[11px] text-white">{asset.cdn}</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">SSL</p><p className="text-[11px] text-green-400">{asset.ssl ? '✓ Activo' : '✗ Inactivo'}</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">Bundle</p><p className="text-[11px] text-white">{asset.size}</p></div>
                                          </div>
                                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                                            <div><p className="text-[9px] text-zinc-600 uppercase">Uptime 30d</p><p className="text-[11px] text-green-400">{asset.uptime30d}%</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">Requests/24h</p><p className="text-[11px] text-white">{asset.requests24h.toLocaleString()}</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">Errores/24h</p><p className={`text-[11px] ${asset.errors24h > 5 ? 'text-yellow-400' : 'text-green-400'}`}>{asset.errors24h}</p></div>
                                            <div><p className="text-[9px] text-zinc-600 uppercase">Bandwidth</p><p className="text-[11px] text-white">{asset.bandwidth}</p></div>
                                          </div>
                                          <div className="mb-3">
                                            <p className="text-[9px] text-zinc-600 uppercase mb-1">Tech Stack</p>
                                            <div className="flex flex-wrap gap-1">{asset.tech.map((t, k) => <span key={k} className="text-[9px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded">{t}</span>)}</div>
                                          </div>
                                          <div className="text-[10px] text-zinc-500">Deploy: <span className="text-zinc-300">{asset.lastDeploy}</span> — <span className="text-zinc-400">{asset.deployedBy}</span></div>
                                          <div className="mt-2 bg-[#007bff]/5 border border-[#007bff]/10 rounded-lg p-2">
                                            <p className="text-[10px] text-zinc-300 leading-relaxed"><Sparkles size={10} className="inline text-[#007bff] mr-1" />{asset.insight}</p>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          {/* 2. Servidores & Cloud */}
                          {mod.name === 'Servidores & Cloud' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Servidores & Cloud Infrastructure</h4>
                                  <p className="text-xs text-zinc-500 mt-1">AWS • Cloudflare • CPU • Memoria • Disco • Alertas</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Servidores & Cloud' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Servidores & Cloud')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Servidores', 0, { iwServidores: kpiValues.iwServidores, iwCostoMensual: kpiValues.iwCostoMensual, iwCpuProm: kpiValues.iwCpuProm, iwAlertas: kpiValues.iwAlertas })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "SERVIDORES", value: kpiValues.iwServidores, sub: "3 Healthy • 1 Warning", subColor: "text-yellow-400" },
                                  { label: "COSTO MENSUAL", value: kpiValues.iwCostoMensual, sub: "vs $1,040 budget", subColor: "text-green-400" },
                                  { label: "CPU PROMEDIO", value: kpiValues.iwCpuProm, sub: "Pico: 72% (Staging)", subColor: "text-zinc-400" },
                                  { label: "ALERTAS ACTIVAS", value: kpiValues.iwAlertas, sub: "0 Críticas", subColor: "text-yellow-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {serversData.map((srv, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 transition-colors">
                                    <div className="flex items-center justify-between mb-3">
                                      <div className="flex items-center space-x-2">
                                        <div className={`w-2 h-2 rounded-full ${srv.status === 'Healthy' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400 animate-pulse'}`} />
                                        <span className="text-sm font-medium text-white">{srv.name}</span>
                                        <span className="text-[10px] text-zinc-500">{srv.provider} — {srv.region}</span>
                                      </div>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${srv.status === 'Healthy' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>{srv.status}</span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-3 mb-3">
                                      {[
                                        { label: "CPU", val: srv.cpu, max: 100, color: srv.cpu > 70 ? 'bg-yellow-500' : 'bg-green-500' },
                                        { label: "RAM", val: srv.memory, max: 100, color: srv.memory > 80 ? 'bg-red-500' : srv.memory > 60 ? 'bg-yellow-500' : 'bg-green-500' },
                                        { label: "Disco", val: srv.disk, max: 100, color: srv.disk > 70 ? 'bg-yellow-500' : 'bg-green-500' },
                                      ].filter(m => m.val !== null).map((m, j) => (
                                        <div key={j}>
                                          <div className="flex items-center justify-between text-[9px] text-zinc-500 mb-1"><span>{m.label}</span><span className="text-white">{m.val}%</span></div>
                                          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.val}%` }} /></div>
                                        </div>
                                      ))}
                                      <div>
                                        <p className="text-[9px] text-zinc-500">Costo</p>
                                        <p className="text-sm text-white font-medium">${srv.cost}<span className={`text-[9px] ml-1 ${srv.costTrend > 0 ? 'text-red-400' : 'text-green-400'}`}>{srv.costTrend > 0 ? `+${srv.costTrend}%` : `${srv.costTrend}%`}</span></p>
                                      </div>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                                      <span>{srv.type} • Uptime: {srv.uptime}</span>
                                      <span>Backup: {srv.backupStatus}</span>
                                    </div>
                                    {srv.alerts.length > 0 && (
                                      <div className="mt-2 space-y-1">
                                        {srv.alerts.map((alert, k) => (
                                          <div key={k} className={`text-[10px] px-2 py-1 rounded-lg ${alert.type === 'warning' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-[#007bff]/10 text-[#007bff]'}`}>
                                            <AlertTriangle size={10} className="inline mr-1" />{alert.text}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                <p className="text-xs text-zinc-300 leading-relaxed">PROD-APP-01 y PROD-DB-01 estables. STAGING-01 requiere upgrade urgente (RAM 85%). Costo total $990/mes — 5% bajo presupuesto. Recomendación: migrar staging a t3.large (+$45/mes) y activar auto-scaling en producción antes de Q4.</p>
                              </div>
                            </>
                          )}

                          {/* 3. Deployments & CI/CD */}
                          {mod.name === 'Deployments & CI/CD' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Pipeline de Deployments</h4>
                                  <p className="text-xs text-zinc-500 mt-1">CI/CD • Historial • Tests • Rollbacks • Versionado</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => openDataEntry('Deployments & CI/CD')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Deploy Manual</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "DEPLOYS (30D)", value: "42", sub: "Promedio: 1.4/día", subColor: "text-zinc-400" },
                                  { label: "SUCCESS RATE", value: "97.6%", sub: "1 rollback en 30d", subColor: "text-green-400" },
                                  { label: "DEPLOY TIME AVG", value: "3m 12s", sub: "-18% vs mes anterior", subColor: "text-green-400" },
                                  { label: "TEST COVERAGE", value: "94%", sub: "Meta: 95%", subColor: "text-yellow-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`space-y-2 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                {deploymentsData.map((dep, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center space-x-2">
                                        <span className={`text-[10px] font-mono ${dep.status === 'Exitoso' ? 'text-green-400' : 'text-red-400'}`}>{dep.id}</span>
                                        <span className="text-xs text-white font-medium">{dep.app}</span>
                                        <span className="text-[10px] text-zinc-500">v{dep.version}</span>
                                      </div>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${dep.status === 'Exitoso' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>{dep.status}</span>
                                    </div>
                                    <div className="grid grid-cols-5 gap-2 text-[10px]">
                                      <div><p className="text-zinc-600">Env</p><p className="text-white">{dep.env}</p></div>
                                      <div><p className="text-zinc-600">Duración</p><p className="text-white">{dep.duration}</p></div>
                                      <div><p className="text-zinc-600">Commits</p><p className="text-white">{dep.commits}</p></div>
                                      <div><p className="text-zinc-600">Tests</p><p className={dep.tests.includes('failed') ? 'text-red-400' : 'text-green-400'}>{dep.tests}</p></div>
                                      <div><p className="text-zinc-600">Autor</p><p className="text-white">{dep.author}</p></div>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 mt-1">{dep.date}{dep.rollbackAvailable && <span className="text-[#007bff] ml-2">Rollback disponible</span>}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                <p className="text-xs text-zinc-300 leading-relaxed">Pipeline saludable. DEP-037 tuvo rollback por 2 tests fallidos — se implementó gate adicional en staging. Deploy time mejoró 18% gracias a caché de dependencias. Cobertura de tests 94% — agregar tests para módulo de Proyecciones alcanzaría 95% target.</p>
                              </div>
                            </>
                          )}

                          {/* 4. Seguridad & SSL */}
                          {mod.name === 'Seguridad & SSL' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Seguridad & Certificados SSL</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Vulnerabilidades • WAF • Compliance • Threat detection</p>
                                </div>
                                <button onClick={() => openDataEntry('Seguridad & SSL')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                {[
                                  { label: "SECURITY SCORE", value: `${securityData.score}/100`, sub: "Meta: 90+  ✓", subColor: "text-green-400" },
                                  { label: "VULNS CRÍTICAS", value: "0", sub: "2 Medias • 5 Bajas", subColor: "text-yellow-400" },
                                  { label: "ATAQUES BLOQ. 30D", value: "2,340", sub: "WAF Cloudflare", subColor: "text-[#007bff]" },
                                  { label: "CERTIFICADOS SSL", value: "2", sub: "Todos válidos y auto-renew", subColor: "text-green-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Certificados SSL</p>
                                <div className="space-y-2">
                                  {securityData.sslCerts.map((cert, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-center justify-between">
                                      <div className="flex items-center space-x-2"><Shield size={14} className="text-green-400" /><span className="text-xs text-white">{cert.domain}</span></div>
                                      <div className="flex items-center space-x-4 text-[10px]">
                                        <span className="text-zinc-500">{cert.issuer}</span>
                                        <span className="text-zinc-400">Expira: {cert.expires}</span>
                                        <span className="text-green-400">{cert.daysLeft}d restantes</span>
                                        {cert.autoRenew && <span className="text-[#007bff]">Auto-renew ✓</span>}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Compliance & Certificaciones</p>
                                <div className="space-y-2">
                                  {securityData.compliance.map((comp, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-white font-medium">{comp.name}</span>
                                        <span className={`text-[10px] ${comp.progress === 100 ? 'text-green-400' : comp.progress > 50 ? 'text-yellow-400' : 'text-zinc-500'}`}>{comp.status}</span>
                                      </div>
                                      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${comp.progress === 100 ? 'bg-green-500' : comp.progress > 50 ? 'bg-yellow-500' : 'bg-zinc-600'}`} style={{ width: `${comp.progress}%` }} /></div>
                                      <p className="text-[10px] text-zinc-500 mt-1">{comp.progress}% completado</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '380ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Amenazas Recientes Bloqueadas</p>
                                <div className="space-y-2">
                                  {securityData.recentThreats.map((threat, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-center justify-between">
                                      <div className="flex items-center space-x-3">
                                        <CheckCircle size={14} className="text-green-400" />
                                        <div>
                                          <p className="text-xs text-white">{threat.type}</p>
                                          <p className="text-[10px] text-zinc-500">{threat.date} • Origen: {threat.origin}</p>
                                        </div>
                                      </div>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${threat.severity === 'Crítica' ? 'bg-red-500/10 text-red-400 border-red-500/20' : threat.severity === 'Alta' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-zinc-700/30 text-zinc-400 border-zinc-700'}`}>{threat.severity} — Bloqueada</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '460ms' }}>
                                <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{securityData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 5. Monitoreo & Uptime */}
                          {mod.name === 'Monitoreo & Uptime' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Monitoreo & Uptime — SLA Tracking</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Uptime • Latencia P50/P95/P99 • Incidentes • MTTR</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Monitoreo & Uptime' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Monitoreo & Uptime')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Monitoreo', 0, { iwUptimeGlobal: kpiValues.iwUptimeGlobal, iwLatencia: kpiValues.iwLatencia, iwErrorRate: kpiValues.iwErrorRate, iwIncidentes: kpiValues.iwIncidentes })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "UPTIME GLOBAL", value: kpiValues.iwUptimeGlobal, sub: "Target: 99.95% ✓", subColor: "text-green-400" },
                                  { label: "LATENCIA P95", value: kpiValues.iwLatencia, sub: "SLA: <500ms ✓", subColor: "text-green-400" },
                                  { label: "ERROR RATE", value: kpiValues.iwErrorRate, sub: "Target: <0.1% ✓", subColor: "text-green-400" },
                                  { label: "INCIDENTES 60D", value: kpiValues.iwIncidentes, sub: "MTTR: 18.3 min", subColor: "text-zinc-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Uptime por Servicio</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {[
                                    { name: "App Principal", val: monitoringData.uptime.app },
                                    { name: "API Gateway", val: monitoringData.uptime.api },
                                    { name: "Blog/CMS", val: monitoringData.uptime.blog },
                                    { name: "Global", val: monitoringData.uptime.global },
                                  ].map((svc, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                                      <p className="text-[10px] text-zinc-500">{svc.name}</p>
                                      <p className={`text-lg font-semibold ${svc.val >= 99.95 ? 'text-green-400' : 'text-yellow-400'}`}>{svc.val}%</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Latencia — Percentiles</p>
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                  <div className="space-y-3">
                                    {[
                                      { label: "P50 (Mediana)", val: monitoringData.responseTime.p50, max: 1000, target: 200 },
                                      { label: "P95", val: monitoringData.responseTime.p95, max: 1000, target: 500 },
                                      { label: "P99", val: monitoringData.responseTime.p99, max: 1000, target: 1000 },
                                    ].map((p, i) => (
                                      <div key={i}>
                                        <div className="flex items-center justify-between text-[10px] mb-1">
                                          <span className="text-zinc-400">{p.label}</span>
                                          <span className={p.val <= p.target ? 'text-green-400' : 'text-red-400'}>{p.val}ms <span className="text-zinc-600">(target: {p.target}ms)</span></span>
                                        </div>
                                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${p.val <= p.target ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${Math.min((p.val/p.max)*100, 100)}%` }} /></div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '380ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Historial de Incidentes</p>
                                <div className="space-y-2">
                                  {monitoringData.incidents.map((inc, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-2">
                                          <span className={`text-[10px] font-mono font-bold ${inc.severity === 'P1' ? 'text-red-400' : inc.severity === 'P2' ? 'text-yellow-400' : 'text-zinc-400'}`}>{inc.severity}</span>
                                          <span className="text-xs text-white">{inc.title}</span>
                                        </div>
                                        <span className="text-[10px] text-green-400">Resuelto — {inc.duration}</span>
                                      </div>
                                      <p className="text-[10px] text-zinc-500">{inc.date} • Causa: <span className="text-zinc-300">{inc.rootCause}</span></p>
                                      <p className="text-[10px] text-zinc-500">Acción: <span className="text-[#007bff]">{inc.action}</span></p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '460ms' }}>
                                <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{monitoringData.insight}</p>
                              </div>
                            </>
                          )}

                          {/* 6. Modificaciones IA — REAL DATA (Phase C) */}
                          {mod.name === 'Modificaciones IA' && (() => {
                            const STATUS_PILL = {
                              pending:           { bg: 'bg-zinc-700/20',   text: 'text-zinc-400',   border: 'border-zinc-600/30',   label: 'En cola' },
                              running:           { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/30',   label: 'Corriendo' },
                              pending_approval:  { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30', label: 'Esperando OK' },
                              done:              { bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/20',  label: 'Completado' },
                              failed:            { bg: 'bg-red-500/10',    text: 'text-red-400',    border: 'border-red-500/30',    label: 'Falló' },
                              cancelled:         { bg: 'bg-zinc-800/40',   text: 'text-zinc-500',   border: 'border-zinc-700/50',   label: 'Cancelado' },
                            };
                            const totalJobs = (jobStats.done || 0) + (jobStats.pending_approval || 0) + (jobStats.failed || 0) + (jobStats.cancelled || 0) + (jobStats.pending || 0) + (jobStats.running || 0);
                            const successRate = totalJobs > 0
                              ? (((jobStats.done || 0) / totalJobs) * 100).toFixed(0)
                              : '—';
                            const avgConfidence = jobs.filter(j => j.confidence != null).length > 0
                              ? (jobs.filter(j => j.confidence != null).reduce((s, j) => s + j.confidence, 0) / jobs.filter(j => j.confidence != null).length).toFixed(0)
                              : '—';

                            return (
                              <>
                                <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                  <div>
                                    <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">IA Jobs · Modificaciones Autónomas</h4>
                                    <p className="text-xs text-zinc-500 mt-1">Tareas que ejecuta Asistente IA en background • Cron diario · 8AM</p>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    {jobActionMessage && (
                                      <span className={`text-[10px] px-2 py-1 rounded-md ${jobActionMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                                        {jobActionMessage.text}
                                      </span>
                                    )}
                                    <button onClick={loadJobsData} disabled={jobsLoading} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1 disabled:opacity-50">
                                      <Activity size={11} className={jobsLoading ? 'animate-spin' : ''} />
                                      <span>Actualizar</span>
                                    </button>
                                    <div className="relative" ref={jobLauncherRef}>
                                      <button onClick={() => setShowJobLauncher(!showJobLauncher)} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1">
                                        <Sparkles size={12} /><span>Ejecutar Job</span>
                                      </button>
                                      {showJobLauncher && (
                                        <div className="absolute top-full right-0 mt-2 w-80 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden">
                                          <div className="p-3 border-b border-zinc-900 bg-black">
                                            <p className="text-[10px] uppercase tracking-wider text-zinc-500">Tipos disponibles</p>
                                          </div>
                                          <div className="max-h-80 overflow-y-auto">
                                            {jobTypes.length === 0 && (
                                              <div className="p-4 text-xs text-zinc-500">Cargando tipos...</div>
                                            )}
                                            {jobTypes.map((jt) => (
                                              <button key={jt.type} onClick={() => handleCreateJob(jt.type)} disabled={executingType === jt.type} className="w-full text-left p-3 border-b border-zinc-900/50 hover:bg-zinc-900 transition-colors group disabled:opacity-50">
                                                <div className="flex items-start justify-between mb-1">
                                                  <p className="text-sm font-medium text-white">{jt.title}</p>
                                                  {jt.requiresApproval && (
                                                    <span className="text-[9px] text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/30">Requiere OK</span>
                                                  )}
                                                </div>
                                                <p className="text-[11px] text-zinc-500 leading-relaxed">{jt.description}</p>
                                                {executingType === jt.type && <p className="text-[10px] text-[#007bff] mt-1">Creando...</p>}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* KPI strip — conteos reales */}
                                <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                  {[
                                    { label: "JOBS TOTALES", value: totalJobs, sub: `${jobStats.done || 0} completados`, subColor: "text-zinc-400" },
                                    { label: "EN COLA / CORRIENDO", value: (jobStats.pending || 0) + (jobStats.running || 0), sub: jobStats.running > 0 ? `${jobStats.running} corriendo ahora` : 'Sin actividad', subColor: jobStats.running > 0 ? "text-blue-400" : "text-zinc-500" },
                                    { label: "ESPERAN APROBACIÓN", value: jobStats.pending_approval || 0, sub: jobStats.pending_approval > 0 ? "Requiere tu OK" : "—", subColor: jobStats.pending_approval > 0 ? "text-yellow-400" : "text-zinc-500" },
                                    { label: "TASA DE ÉXITO", value: `${successRate}${successRate !== '—' ? '%' : ''}`, sub: `Confianza prom: ${avgConfidence}${avgConfidence !== '—' ? '%' : ''}`, subColor: "text-green-400" },
                                  ].map((kpi, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                      <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                      <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                    </div>
                                  ))}
                                </div>

                                {/* Jobs list — real backend data */}
                                <div className={`space-y-3 mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                  {jobs.length === 0 && !jobsLoading && (
                                    <div className="bg-zinc-950 border border-dashed border-zinc-800 rounded-xl p-8 text-center">
                                      <Sparkles size={20} className="text-zinc-700 mx-auto mb-2" />
                                      <p className="text-xs text-zinc-500 mb-3">No hay jobs todavía. Ejecuta uno desde el botón superior.</p>
                                      <button onClick={() => handleCreateJob('health_snapshot')} disabled={executingType === 'health_snapshot'} className="text-xs text-[#007bff] hover:text-white transition-colors disabled:opacity-50">
                                        {executingType === 'health_snapshot' ? 'Creando...' : '→ Crear Snapshot de Salud (rápido)'}
                                      </button>
                                    </div>
                                  )}
                                  {jobs.map((job) => {
                                    const pill = STATUS_PILL[job.status] || STATUS_PILL.pending;
                                    const shortId = job.id.slice(0, 8).toUpperCase();
                                    const dateStr = new Date(job.created_at).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                                    const isAnimating = job.status === 'running' || job.status === 'pending';
                                    return (
                                      <div key={job.id} className={`bg-zinc-950 border ${isAnimating ? 'border-blue-500/30' : 'border-zinc-800 hover:border-zinc-700'} rounded-xl p-4 transition-colors`}>
                                        <div className="flex items-center justify-between mb-2">
                                          <div className="flex items-center space-x-2 min-w-0">
                                            <span className="text-[10px] font-mono text-[#007bff] shrink-0">JOB-{shortId}</span>
                                            <span className="text-xs text-white font-medium truncate">{job.title}</span>
                                          </div>
                                          <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${pill.bg} ${pill.text} ${pill.border}`}>
                                            {pill.label}{isAnimating && <span className="ml-1 inline-block animate-pulse">●</span>}
                                          </span>
                                        </div>
                                        {job.impact && (
                                          <p className="text-[11px] text-zinc-300 mb-2 leading-relaxed">{job.impact}</p>
                                        )}
                                        {job.error && (
                                          <p className="text-[11px] text-red-400 bg-red-500/5 border border-red-500/20 rounded p-2 mb-2">⚠️ {job.error}</p>
                                        )}
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center space-x-3 text-[10px] text-zinc-500">
                                            <span>{dateStr}</span>
                                            <span className={`px-1.5 py-0.5 rounded text-[9px] ${job.triggered_by === 'cron' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                              {job.triggered_by === 'cron' ? 'Programado' : 'Manual'}
                                            </span>
                                            {job.confidence != null && (
                                              <span>Conf: <span className="text-green-400">{job.confidence}%</span></span>
                                            )}
                                          </div>
                                          <div className="flex items-center space-x-2">
                                            {job.status === 'pending_approval' && (
                                              <>
                                                <button onClick={() => handleApproveJob(job.id)} className="text-[10px] text-green-400 bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 px-2 py-1 rounded transition-colors">
                                                  Aprobar
                                                </button>
                                                <button onClick={() => handleCancelJob(job.id)} className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors">
                                                  Rechazar
                                                </button>
                                              </>
                                            )}
                                            {job.status === 'pending' && (
                                              <button onClick={() => handleCancelJob(job.id)} className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors">
                                                Cancelar
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>

                                {/* AI Insight footer */}
                                <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                  <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                  <p className="text-xs text-zinc-300 leading-relaxed">
                                    {totalJobs === 0
                                      ? 'Aún no se han ejecutado jobs en esta organización. Los jobs cron correrán automáticamente a las 8 AM diarias. Mientras tanto, ejecuta uno manualmente para probar el sistema.'
                                      : `${totalJobs} job${totalJobs !== 1 ? 's' : ''} en total · Tasa de éxito ${successRate}${successRate !== '—' ? '%' : ''}. ${(jobStats.pending_approval || 0) > 0 ? `⚠️ ${jobStats.pending_approval} requiere${jobStats.pending_approval > 1 ? 'n' : ''} tu aprobación.` : 'Todos los jobs procesados.'}`}
                                  </p>
                                </div>
                              </>
                            );
                          })()}

                          {/* 7. Costos & Recursos */}
                          {mod.name === 'Costos & Recursos' && (
                            <>
                              <div className={`flex items-center justify-between mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '80ms' }}>
                                <div>
                                  <h4 className="text-sm font-medium text-[#007bff] uppercase tracking-widest">Costos & Recursos Cloud</h4>
                                  <p className="text-xs text-zinc-500 mt-1">Desglose mensual • Tendencias • Optimización • Budget tracking</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button onClick={() => setImportModal({ moduleName: 'Costos & Recursos' })} className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700 hover:border-[#007bff]/50 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Upload size={11} /><span>Importar</span></button>
                                  <button onClick={() => openDataEntry('Costos & Recursos')} className="text-xs text-[#007bff] bg-[#007bff]/10 border border-[#007bff]/20 hover:bg-[#007bff]/20 px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"><Plus size={12} /><span>Agregar</span></button>
                                  <button className="text-xs text-white bg-black border border-zinc-800 hover:border-[#007bff]/50 px-3 py-1.5 rounded-lg transition-colors">Exportar</button>
                                </div>
                              </div>

                              <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 relative group/kpistrip ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '160ms' }}>
                                <button onClick={() => openEditEntry('KPI: Costos Cloud', 0, { iwCostoTotal: kpiValues.iwCostoTotal, iwCostoRequest: kpiValues.iwCostoRequest, iwTendencia: kpiValues.iwTendencia, iwAhorroYtd: kpiValues.iwAhorroYtd })} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-colors opacity-0 group-hover/kpistrip:opacity-100" title="Editar KPIs"><Pencil size={12} /></button>
                                {[
                                  { label: "COSTO TOTAL MES", value: kpiValues.iwCostoTotal, sub: "Budget: $1,040 (-4.8%)", subColor: "text-green-400" },
                                  { label: "COSTO POR REQUEST", value: kpiValues.iwCostoRequest, sub: "144.6k req/día", subColor: "text-zinc-400" },
                                  { label: "TENDENCIA", value: kpiValues.iwTendencia, sub: "vs mes anterior", subColor: "text-green-400" },
                                  { label: "AHORRO YTD", value: kpiValues.iwAhorroYtd, sub: "Optimizaciones IA", subColor: "text-green-400" },
                                ].map((kpi, i) => (
                                  <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-xl font-semibold text-white mt-1">{kpi.value}</p>
                                    <p className={`text-[11px] mt-1 ${kpi.subColor}`}>{kpi.sub}</p>
                                  </div>
                                ))}
                              </div>

                              <div className={`mb-6 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '220ms' }}>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Desglose por Servicio</p>
                                <div className="space-y-3">
                                  {[
                                    { name: "PROD-DB-01 (RDS)", cost: 420, pct: 42, color: "bg-blue-500", trend: "+3%" },
                                    { name: "PROD-APP-01 (EC2)", cost: 285, pct: 29, color: "bg-purple-500", trend: "-5%" },
                                    { name: "CDN Cloudflare", cost: 200, pct: 20, color: "bg-cyan-500", trend: "0%" },
                                    { name: "STAGING-01 (EC2)", cost: 85, pct: 9, color: "bg-yellow-500", trend: "+12%" },
                                  ].map((svc, i) => (
                                    <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-2">
                                          <div className={`w-2.5 h-2.5 rounded-full ${svc.color}`} />
                                          <span className="text-sm font-medium text-white">{svc.name}</span>
                                        </div>
                                        <span className="text-xs text-white font-medium">${svc.cost}/mes <span className={`text-[10px] ml-1 ${svc.trend.startsWith('+') ? 'text-red-400' : svc.trend === '0%' ? 'text-zinc-500' : 'text-green-400'}`}>{svc.trend}</span></span>
                                      </div>
                                      <div className="flex items-center space-x-3">
                                        <div className="flex-1"><div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${svc.color}`} style={{ width: `${svc.pct}%` }} /></div></div>
                                        <span className="text-[10px] text-zinc-400 w-8 text-right">{svc.pct}%</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className={`bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4 ${isActive && moduleAnimation.phase === 'content-visible' ? 'animate-progressive-box' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
                                <div className="flex items-center space-x-2 mb-2"><Sparkles size={14} className="text-[#007bff]" /><span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Asistente IA</span></div>
                                <p className="text-xs text-zinc-300 leading-relaxed">Costos 4.8% bajo budget — bien controlados. RDS es el 42% del gasto: evaluar Reserved Instances (ahorro estimado 35%). Staging creció 12% por Analytics Beta — se normaliza al lanzar a producción. Proyección anual: $11,880 (budget: $12,480).</p>
                              </div>
                            </>
                          )}

                          {/* ========================================= */}
                          {/* PLACEHOLDER PARA MÓDULOS AÚN NO DESARROLLADOS */}
                          {/* ========================================= */}
                          {mod.name !== 'Gestión de Talentos' && mod.name !== 'Asistencias' && mod.name !== 'Preferencias' && mod.name !== 'Quejas y Solicitudes' && mod.name !== 'Capacitación' && activeSector !== 'conta' && activeSector !== 'mkt' && activeSector !== 'web' && (
                            <div className="py-12 flex flex-col items-center justify-center text-zinc-500">
                              <Activity size={32} className="mb-4 opacity-50 text-zinc-600" />
                              <p className="text-sm">Módulo en fase de desarrollo o configuración.</p>
                            </div>
                          )}

                          {/* Registros agregados por el usuario */}
                          {customEntries[mod.name] && customEntries[mod.name].length > 0 && (
                            <div className="mt-6 animate-progressive-box">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-medium text-emerald-400 uppercase tracking-widest flex items-center space-x-2">
                                  <CheckCircle size={14} />
                                  <span>Registros Agregados ({customEntries[mod.name].length})</span>
                                </h4>
                              </div>
                              <div className="space-y-2">
                                {customEntries[mod.name].map((entry, ei) => (
                                  <div key={entry.id} className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-[10px] text-emerald-400 font-medium uppercase">Registro #{ei + 1}</span>
                                      <div className="flex items-center space-x-2">
                                        <button onClick={(e) => { e.stopPropagation(); const config = moduleFieldConfigs[mod.name]; const existingData = {}; (entry.fields ?? []).forEach(f => { const field = config?.fields?.find(cf => cf.label === f.label); if (field) existingData[field.key] = f.value; }); openEditEntry(mod.name, ei, existingData); }} className="p-1 text-zinc-500 hover:text-yellow-400 transition-colors"><Pencil size={12} /></button>
                                        <span className="text-[10px] text-zinc-500">{entry.date}</span>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                      {(entry.fields ?? []).map((f, fi) => (
                                        <div key={fi} className="flex items-baseline space-x-1">
                                          <span className="text-[10px] text-zinc-500">{f.label}:</span>
                                          <span className="text-xs text-white font-medium truncate">{f.value}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}
        </main>

        {/* PANEL FLOTANTE DE BÚSQUEDA Y SUGERENCIAS */}
        {shouldRenderSearch && (
          <div ref={searchRef} className="fixed bottom-12 left-0 right-0 z-[100] flex flex-col items-center justify-end pointer-events-none gap-2">
            <div className="flex flex-col gap-1.5 w-full items-center mb-1">
              {basicSearches.map((searchItem, index) => {
                const enterDelay = (basicSearches.length - 1 - index) * 120; 
                const exitDelay = index * 100; 
                const isSelected = selectedSearchId === searchItem.id;
                
                return (
                  <button
                    key={searchItem.id}
                    onClick={() => {
                      setSelectedSearchId(searchItem.id);
                      setSearchTerm(searchItem.text);
                      setTimeout(() => {
                        setActiveSector(searchItem.sectorId);
                        setIsSearchOpen(false);
                      }, 550); 
                    }}
                    style={{ animationDelay: `${isSearchClosing ? exitDelay : enterDelay}ms` }}
                    className={`pointer-events-auto w-[75vw] sm:w-[36vw] max-w-4xl bg-zinc-900/80 backdrop-blur-xl border rounded-full px-4 py-1.5 flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-colors duration-300 ${isSearchClosing ? 'animate-staggered-pill-down opacity-100' : 'animate-staggered-pill opacity-0'} ${isSelected ? 'border-[#007bff]/50 bg-[#007bff]/10' : 'border-zinc-800 hover:border-zinc-700'}`}
                  >
                    <span className={`text-[11px] sm:text-xs font-medium tracking-wide transition-colors ${isSelected ? 'text-[#007bff]' : 'text-zinc-400'}`}>{searchItem.text}</span>
                    <Search size={12} className={`transition-colors ${isSelected ? 'text-[#007bff]' : 'text-zinc-600'}`} />
                  </button>
                );
              })}
            </div>
            <div style={{ animationDelay: isSearchClosing ? '250ms' : '0ms' }} className={`w-[90vw] sm:w-[48vw] max-w-5xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(0,123,255,0.15)] flex items-center p-1 sm:p-1.5 pointer-events-auto ${isSearchClosing ? 'animate-smooth-slide-down-bottom' : 'animate-smooth-slide-up-bottom'}`}>
              <div className="flex-1 flex items-center px-3 sm:px-4">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Consultar leads, reportes o métricas..." className="flex-1 bg-transparent border-none text-white text-xs sm:text-sm placeholder-zinc-500 focus:outline-none focus:ring-0" autoFocus />
              </div>
              <button className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#007bff] text-white flex items-center justify-center shadow-[0_0_15px_rgba(0,123,255,0.4)] hover:bg-[#0056b3] transition-colors shrink-0"><Search size={14} /></button>
            </div>
          </div>
        )}

        {/* MODAL DE INGRESO DE DATOS */}
        {dataEntryModal && moduleFieldConfigs[dataEntryModal.moduleName] && (() => {
          const config = moduleFieldConfigs[dataEntryModal.moduleName];
          return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={() => setDataEntryModal(null)}>
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
              <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-lg max-h-[85vh] bg-zinc-950 border border-zinc-800 rounded-2xl shadow-[0_0_60px_rgba(0,123,255,0.15)] overflow-hidden animate-smooth-dropdown">

                {/* Header */}
                <div className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${dataEntryModal.mode === 'edit' ? 'bg-yellow-500/10' : 'bg-[#007bff]/10'}`}>{dataEntryModal.mode === 'edit' ? <Pencil size={18} className="text-yellow-400" /> : <Plus size={18} className="text-[#007bff]" />}</div>
                      <div>
                        <h2 className="text-lg font-semibold text-white">{dataEntryModal.mode === 'edit' ? 'Editar' : config.title}</h2>
                        <p className="text-[11px] text-zinc-500">{dataEntryModal.moduleName}</p>
                      </div>
                    </div>
                    <button onClick={() => setDataEntryModal(null)} className="p-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Formulario */}
                <div className="overflow-y-auto max-h-[calc(85vh-140px)] px-6 py-5 space-y-4">
                  {config.fields.map((field, fi) => {
                    const dynOpts = field.dynamicOptions ? getDynamicOptions(field.dynamicOptions) : null;
                    const hasError = formErrors[field.key];
                    return (
                      <div key={fi}>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>

                        {field.type === 'text' && (
                          <input
                            type="text"
                            value={formData[field.key] || ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value)}
                            placeholder={field.placeholder || ''}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/60 transition-colors`}
                          />
                        )}

                        {field.type === 'number' && (
                          <input
                            type="number"
                            value={formData[field.key] ?? ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                            min={field.min} max={field.max} step={field.step || 1}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/60 transition-colors`}
                          />
                        )}

                        {field.type === 'textarea' && (
                          <textarea
                            value={formData[field.key] || ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value)}
                            placeholder={field.placeholder || ''}
                            rows={3}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/60 transition-colors resize-none`}
                          />
                        )}

                        {field.type === 'date' && (
                          <input
                            type="date"
                            value={formData[field.key] || ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value)}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#007bff]/60 transition-colors [color-scheme:dark]`}
                          />
                        )}

                        {field.type === 'select' && !dynOpts && (
                          <select
                            value={formData[field.key] || ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value)}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#007bff]/60 transition-colors`}
                          >
                            <option value="" className="text-zinc-600">Seleccionar...</option>
                            {field.options.map((opt, oi) => (
                              <option key={oi} value={opt}>{opt}</option>
                            ))}
                          </select>
                        )}

                        {field.type === 'select' && dynOpts && (
                          <select
                            value={formData[field.key] ?? ''}
                            onChange={(e) => handleFormChange(field.key, e.target.value)}
                            className={`w-full bg-zinc-900 border ${hasError ? 'border-red-500/60' : 'border-zinc-700'} rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#007bff]/60 transition-colors`}
                          >
                            <option value="" className="text-zinc-600">Seleccionar...</option>
                            {dynOpts.map((opt, oi) => (
                              <option key={oi} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        )}

                        {field.type === 'range' && (
                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              value={formData[field.key] ?? field.min ?? 0}
                              onChange={(e) => handleFormChange(field.key, Number(e.target.value))}
                              min={field.min ?? 0} max={field.max ?? 100}
                              className="flex-1 accent-[#007bff] h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer"
                            />
                            <span className="text-sm font-medium text-white w-10 text-right">{formData[field.key] ?? field.min ?? 0}</span>
                          </div>
                        )}

                        {hasError && <p className="text-[10px] text-red-400 mt-1">{hasError}</p>}
                      </div>
                    );
                  })}

                  {/* Botón Guardar */}
                  <div className="pt-3 border-t border-zinc-800/50">
                    <button
                      onClick={handleFormSave}
                      className="w-full py-2.5 bg-[#007bff] text-white rounded-lg text-sm font-medium flex items-center justify-center space-x-2 hover:bg-[#0056b3] transition-all shadow-[0_0_15px_rgba(0,123,255,0.3)]"
                    >
                      <Save size={16} />
                      <span>{dataEntryModal.mode === 'edit' ? 'Actualizar' : 'Guardar'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* MODAL DE REPORTE EJECUTIVO */}
        {showReport && reportData && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={() => setShowReport(false)}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-2xl max-h-[85vh] bg-zinc-950 border border-zinc-800 rounded-2xl shadow-[0_0_60px_rgba(0,123,255,0.15)] overflow-hidden animate-smooth-dropdown">

              {/* Header del Reporte */}
              <div className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-[#007bff]/10"><Sparkles size={18} className="text-[#007bff]" /></div>
                    <div>
                      <h2 className="text-lg font-semibold text-white">{reportData.title}</h2>
                      <p className="text-[11px] text-zinc-500">{reportData.subtitle} — {reportData.date}, {reportData.hour}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-400 flex items-center space-x-1.5 hover:bg-zinc-700 transition-colors cursor-default opacity-60">
                      <Download size={12} /><span>Descargar PDF</span>
                    </button>
                    <button onClick={() => setShowReport(false)} className="p-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Contenido del Reporte */}
              <div className="overflow-y-auto max-h-[calc(85vh-140px)] px-6 py-5 space-y-5">
                {reportData.sections.map((section, si) => (
                  <div key={si} className="animate-progressive-box" style={{ animationDelay: `${si * 80}ms` }}>
                    <h3 className="text-xs font-semibold text-[#007bff] uppercase tracking-wider mb-3 flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#007bff]"></span>
                      <span>{section.title}</span>
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {section.items.map((item, ii) => (
                        <div key={ii} className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl px-3 py-2.5">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">{item.label}</p>
                          <p className="text-sm font-medium text-white truncate">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Insight Asistente IA */}
                <div className="animate-progressive-box" style={{ animationDelay: `${reportData.sections.length * 80}ms` }}>
                  <div className="bg-[#007bff]/5 border border-[#007bff]/20 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Sparkles size={14} className="text-[#007bff]" />
                      <span className="text-xs font-medium text-[#007bff] uppercase tracking-wider">Análisis Asistente IA</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{reportData.insight}</p>
                  </div>
                </div>

                {/* Footer del Reporte */}
                <div className="border-t border-zinc-800/50 pt-4 pb-2 flex items-center justify-between">
                  <p className="text-[10px] text-zinc-600">Generado por Asistente IA — Business OS v2.4.1</p>
                  <p className="text-[10px] text-zinc-600">{reportData.date} {reportData.hour}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PANEL FLOTANTE DE IA — CHAT COMPLETO */}
        {shouldRenderAi && (
          <div className="fixed bottom-0 left-0 right-0 z-[100] flex justify-center pointer-events-none pb-4 sm:pb-6">
            <div ref={aiRef} className={`pointer-events-auto w-[94vw] sm:w-[52vw] max-w-2xl flex flex-col ${isAiClosing ? 'animate-smooth-slide-down-bottom' : 'animate-smooth-slide-up-bottom'}`}>

              {/* Mensajes del chat — pills flotantes */}
              {aiMessages.length > 0 && (
                <div className="mb-3 max-h-[55vh] overflow-y-auto px-1 space-y-2.5 scrollbar-thin" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.15) transparent' }}>
                  {aiMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      style={{ animation: `fadeUpProgressive 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards` }}>
                      {msg.role === 'ai' && (
                        <div className="w-6 h-6 rounded-full bg-[#007bff]/15 border border-[#007bff]/30 flex items-center justify-center mr-2 mt-1 shrink-0">
                          <Sparkles size={10} className="text-[#007bff]" />
                        </div>
                      )}
                      <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-lg ${
                        msg.role === 'user'
                          ? 'bg-[#007bff] text-white rounded-br-md'
                          : 'bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/60 text-zinc-200 rounded-bl-md'
                      }`}>
                        {msg.text.split('\n').map((line, li) => (
                          <span key={li}>{line}{li < msg.text.split('\n').length - 1 && <br/>}</span>
                        ))}
                        <span className={`block text-[9px] mt-1.5 ${msg.role === 'user' ? 'text-white/50 text-right' : 'text-zinc-500'}`}>{msg.time}</span>
                      </div>
                    </div>
                  ))}

                  {/* Typing indicator */}
                  {aiTyping && (
                    <div className="flex justify-start" style={{ animation: `fadeUpProgressive 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards` }}>
                      <div className="w-6 h-6 rounded-full bg-[#007bff]/15 border border-[#007bff]/30 flex items-center justify-center mr-2 mt-1 shrink-0">
                        <Sparkles size={10} className="text-[#007bff] animate-pulse" />
                      </div>
                      <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/60 rounded-2xl rounded-bl-md px-4 py-3 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#007bff] animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#007bff] animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#007bff] animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  )}
                  <div ref={aiChatEndRef} />
                </div>
              )}

              {/* Sugerencias rápidas — solo si no hay mensajes */}
              {aiMessages.length === 0 && (
                <div className="mb-3 flex flex-wrap justify-center gap-2 px-1">
                  {[
                    { text: 'Resumen general', icon: '📊' },
                    { text: '¿Cómo van las campañas?', icon: '🎯' },
                    { text: 'Estado de servidores', icon: '🖥️' },
                    { text: 'Reporte de SEO', icon: '🔍' },
                  ].map((sug, si) => (
                    <button key={si} onClick={() => { setAiPrompt(sug.text); }}
                      className="px-3 py-1.5 bg-zinc-900/80 backdrop-blur-xl border border-zinc-700/50 rounded-full text-[11px] text-zinc-400 hover:text-[#007bff] hover:border-[#007bff]/40 hover:bg-[#007bff]/5 transition-all duration-300 flex items-center space-x-1.5"
                      style={{ animation: `fadeUpProgressive 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards`, animationDelay: `${si * 80}ms`, opacity: 0 }}>
                      <span>{sug.icon}</span>
                      <span>{sug.text}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Input bar — pill con glow */}
              <div className="bg-zinc-900/90 backdrop-blur-xl border border-zinc-800 rounded-full flex items-center p-1 sm:p-1.5 animate-ai-glow">
                <div className="p-1.5 sm:p-2 rounded-full bg-[#007bff]/10 text-[#007bff] mx-1 sm:mx-2 shrink-0 animate-pulse"><Sparkles size={14} /></div>
                <div className="flex-1 flex items-center px-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAiSend(); }}
                    placeholder="Pregúntale a Asistente IA..."
                    className="flex-1 bg-transparent border-none text-white text-xs sm:text-sm placeholder-[#007bff]/50 focus:outline-none focus:ring-0"
                    autoFocus
                    disabled={aiTyping}
                  />
                </div>
                <button
                  onClick={handleAiSend}
                  disabled={aiTyping || !aiPrompt.trim()}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#007bff] text-white flex items-center justify-center hover:bg-[#0056b3] transition-all shrink-0 shadow-[0_0_15px_rgba(0,123,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={12} className="ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══ IMPORT MODAL — Sistema de Importación Inteligente ═══ */}
        {importModal && (
          <ImportModal
            moduleName={importModal.moduleName}
            activeSector={activeSector}
            sectors={sectors}
            moduleFieldConfigs={moduleFieldConfigs}
            onSave={handleImportSave}
            onClose={() => setImportModal(null)}
          />
        )}

        <SettingsModal
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          user={currentUser}
          org={currentOrg}
          onUserUpdate={(u) => {
            setCurrentUser(u);
            try { localStorage.setItem('bizos_user', JSON.stringify(u)); } catch { /* noop */ }
          }}
          onOrgUpdate={(o) => {
            setCurrentOrg(o);
            try { localStorage.setItem('bizos_org', JSON.stringify(o)); } catch { /* noop */ }
          }}
        />

      </div>
    </>
  );
};

export default App;








