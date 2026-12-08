// ═══════════════════════════════════════════════════════════════
//  SSE MANAGER — Server-Sent Events para push en tiempo real
//
//  Mantiene un Map de orgId → Set<connection>. Cada conexión
//  es un objeto { reply, userId, connectedAt }.
//
//  Otros servicios (runner, notifications) llaman a emit()
//  para enviar un evento a todos los usuarios conectados de
//  una org. Eso elimina la necesidad de polling desde el frontend.
//
//  Heartbeat cada 30s mantiene la conexión viva y detecta
//  clientes desconectados (errores de write causan cleanup).
// ═══════════════════════════════════════════════════════════════

/** @type {Map<string, Set<{reply, userId, connectedAt}>>} */
const orgConnections = new Map();

let heartbeatTimer = null;
const HEARTBEAT_INTERVAL_MS = 30_000;

// ─── Connection management ──────────────────────────────────

/**
 * Registra una conexión SSE para una org.
 * @param {string} orgId
 * @param {object} reply   - Fastify reply (raw response)
 * @param {string} userId
 * @returns {function} cleanup - llama a esta función cuando la conexión se cierra
 */
export function subscribe(orgId, reply, userId) {
  if (!orgConnections.has(orgId)) {
    orgConnections.set(orgId, new Set());
  }

  const conn = { reply, userId, connectedAt: Date.now() };
  orgConnections.get(orgId).add(conn);

  // Cleanup automático cuando el cliente se desconecta
  const cleanup = () => {
    const conns = orgConnections.get(orgId);
    if (conns) {
      conns.delete(conn);
      if (conns.size === 0) orgConnections.delete(orgId);
    }
  };

  return cleanup;
}

/**
 * Emite un evento SSE a todos los usuarios conectados de una org.
 *
 * @param {string} orgId
 * @param {string} event    - nombre del evento (ej: 'job:updated', 'notification:new')
 * @param {object} data     - payload JSON
 * @param {string} [userId] - si se pasa, solo envía a ese usuario
 */
export function emit(orgId, event, data, userId = null) {
  const conns = orgConnections.get(orgId);
  if (!conns || conns.size === 0) return;

  const message = formatSSE(event, data);
  const dead = [];

  for (const conn of conns) {
    // Filtro por usuario si se especifica
    if (userId && conn.userId !== userId) continue;

    try {
      conn.reply.raw.write(message);
    } catch {
      // Cliente desconectado — marcar para limpiar
      dead.push(conn);
    }
  }

  // Limpiar conexiones muertas
  for (const conn of dead) {
    conns.delete(conn);
  }
  if (conns.size === 0) orgConnections.delete(orgId);
}

/**
 * Número de conexiones activas (para health/metrics).
 */
export function getStats() {
  let totalConns = 0;
  let totalOrgs = 0;
  for (const [, conns] of orgConnections) {
    totalOrgs++;
    totalConns += conns.size;
  }
  return { orgs: totalOrgs, connections: totalConns };
}

// ─── Heartbeat ──────────────────────────────────────────────

function sendHeartbeats() {
  const comment = ': heartbeat\n\n';
  const dead = [];

  for (const [orgId, conns] of orgConnections) {
    for (const conn of conns) {
      try {
        conn.reply.raw.write(comment);
      } catch {
        dead.push({ orgId, conn });
      }
    }
  }

  // Cleanup
  for (const { orgId, conn } of dead) {
    const conns = orgConnections.get(orgId);
    if (conns) {
      conns.delete(conn);
      if (conns.size === 0) orgConnections.delete(orgId);
    }
  }
}

export function startHeartbeat() {
  if (heartbeatTimer) return;
  heartbeatTimer = setInterval(sendHeartbeats, HEARTBEAT_INTERVAL_MS);
}

export function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

// ─── SSE formatting ─────────────────────────────────────────

function formatSSE(event, data) {
  let msg = '';
  if (event) msg += `event: ${event}\n`;
  msg += `data: ${JSON.stringify(data)}\n`;
  msg += `id: ${Date.now()}\n`;
  msg += '\n';
  return msg;
}
