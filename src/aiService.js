// ═══════════════════════════════════════════════════════════════
//  AI SERVICE — Business OS
//  Servicio de mejora inteligente usando Claude API (Anthropic)
//  Analiza datos importados, corrige valores ambiguos,
//  infiere campos faltantes y genera sugerencias contextuales.
// ═══════════════════════════════════════════════════════════════

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

/**
 * Obtiene la API key configurada.
 * Busca en: 1) import.meta.env 2) localStorage 3) null
 */
export function getApiKey() {
  // 1. Variable de entorno (Vite)
  const envKey = import.meta.env?.VITE_ANTHROPIC_API_KEY;
  if (envKey && envKey !== 'tu_clave_api_aqui') return envKey;

  // 2. localStorage (configuración del usuario en el portal)
  const stored = localStorage.getItem('bizos_anthropic_key');
  if (stored) return stored;

  return null;
}

/**
 * Guarda la API key en localStorage
 */
export function setApiKey(key) {
  if (key) {
    localStorage.setItem('bizos_anthropic_key', key);
  } else {
    localStorage.removeItem('bizos_anthropic_key');
  }
}

/**
 * Verifica si hay una API key configurada y válida
 */
export function hasApiKey() {
  return !!getApiKey();
}

/**
 * Llama a la API de Claude con el mensaje dado.
 * Usa streaming: false para simplicidad.
 *
 * @param {string} systemPrompt - Instrucciones del sistema
 * @param {string} userMessage - Mensaje del usuario
 * @param {Object} options - { maxTokens, temperature }
 * @returns {Promise<string>} - Respuesta de Claude
 */
async function callClaude(systemPrompt, userMessage, options = {}) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  const { maxTokens = 2048, temperature = 0.3 } = options;

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) throw new Error('INVALID_API_KEY');
    if (response.status === 429) throw new Error('RATE_LIMITED');
    throw new Error(errorData?.error?.message || `API Error ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text || '';
}

// ═══════════════════════════════════════════════════════════════
//  FUNCIONES PRINCIPALES DE AI ENHANCEMENT
// ═══════════════════════════════════════════════════════════════

/**
 * Mejora la extracción usando Claude.
 * Recibe los datos extraídos por el motor local + el texto original,
 * y retorna valores corregidos, campos faltantes inferidos, y sugerencias.
 *
 * @param {string} rawText - Texto original importado
 * @param {Array} extractedFields - Resultados del motor local [{ key, label, value, confidence }]
 * @param {string} moduleName - Nombre del módulo destino
 * @param {Array} moduleFields - Definición de campos del módulo [{ key, label, type, min, max }]
 * @returns {Promise<{ enhanced: Array, suggestions: string[], confidence: number }>}
 */
export async function enhanceExtraction(rawText, extractedFields, moduleName, moduleFields) {
  const systemPrompt = `Eres un asistente de datos empresariales para el Business OS. Tu tarea es analizar texto importado y mejorar la extracción de métricas de negocio.

REGLAS ESTRICTAS:
- Solo devuelve valores que puedas inferir con alta confianza del texto proporcionado
- Si no puedes determinar un valor, devuelve null
- Respeta los formatos: moneda ($X.XM, $X,XXX), porcentaje (XX%), números con sufijo (Xk, X días)
- Si el motor local ya extrajo un valor correcto, mantenlo igual
- Si detectas un error obvio en la extracción local (ej: confundió un campo con otro), corrígelo
- Considera el contexto del módulo "${moduleName}" para interpretar valores ambiguos

MÓDULO DESTINO: ${moduleName}
CAMPOS DISPONIBLES:
${moduleFields.map(f => `- ${f.key} (${f.label}): tipo=${f.type || 'text'}${f.min !== undefined ? `, min=${f.min}` : ''}${f.max !== undefined ? `, max=${f.max}` : ''}`).join('\n')}

RESPONDE EXCLUSIVAMENTE en JSON con esta estructura:
{
  "enhanced": [
    { "key": "fieldKey", "value": "valor_corregido_o_inferido", "confidence": "high|medium", "reason": "explicación breve" }
  ],
  "suggestions": ["sugerencia 1 de mejora de datos", "sugerencia 2"],
  "overallQuality": 85
}

- "enhanced": solo campos donde MEJORAS el valor (corrección o inferencia nueva). NO incluyas campos donde el valor local ya es correcto.
- "suggestions": 1-3 sugerencias breves y útiles sobre los datos (ej: "El margen EBITDA de 45% es inusualmente alto, verifica")
- "overallQuality": 0-100, qué tan completa y confiable es la data importada`;

  const userMessage = `TEXTO IMPORTADO:
"""
${rawText.substring(0, 3000)}
"""

EXTRACCIÓN DEL MOTOR LOCAL:
${extractedFields.map(f => `- ${f.label} (${f.key}): ${f.value !== null ? `"${f.value}" [${f.confidence}]` : 'NO ENCONTRADO'}`).join('\n')}

Analiza el texto y mejora la extracción. Corrige errores, infiere campos faltantes si hay suficiente información en el texto, y genera sugerencias útiles.`;

  const response = await callClaude(systemPrompt, userMessage, { maxTokens: 1500, temperature: 0.2 });

  // Parsear respuesta JSON
  try {
    // Buscar el JSON en la respuesta (puede tener texto antes/después)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');

    const result = JSON.parse(jsonMatch[0]);
    return {
      enhanced: Array.isArray(result.enhanced) ? result.enhanced : [],
      suggestions: Array.isArray(result.suggestions) ? result.suggestions : [],
      overallQuality: typeof result.overallQuality === 'number' ? result.overallQuality : null,
    };
  } catch (parseErr) {
    console.warn('[AI Service] Error parsing response:', parseErr);
    return { enhanced: [], suggestions: [], overallQuality: null };
  }
}

/**
 * Genera un resumen contextual de los datos importados.
 * Útil para el paso de confirmación.
 *
 * @param {Object} dataToSave - { key: value } de datos a guardar
 * @param {string} moduleName - Nombre del módulo
 * @returns {Promise<string>} - Resumen en español (1-2 oraciones)
 */
export async function generateDataSummary(dataToSave, moduleName) {
  const systemPrompt = `Eres un analista de datos empresariales. Genera un resumen ejecutivo BREVE (máximo 2 oraciones) de los datos importados al módulo "${moduleName}" del Business OS. Sé conciso, profesional y en español.`;

  const userMessage = `Datos importados a "${moduleName}":\n${Object.entries(dataToSave).map(([k, v]) => `${k}: ${v}`).join('\n')}`;

  try {
    return await callClaude(systemPrompt, userMessage, { maxTokens: 200, temperature: 0.4 });
  } catch {
    return null;
  }
}

/**
 * Valida la API key intentando una llamada mínima.
 * @returns {Promise<boolean>}
 */
export async function validateApiKey() {
  try {
    await callClaude('Responde OK', 'test', { maxTokens: 10, temperature: 0 });
    return true;
  } catch (err) {
    if (err.message === 'INVALID_API_KEY') return false;
    if (err.message === 'NO_API_KEY') return false;
    // Rate limit u otro error transitorio = key probablemente válida
    return err.message === 'RATE_LIMITED';
  }
}
