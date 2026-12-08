// ═══════════════════════════════════════════════════════════════
//  SSE EVENTS ROUTE — /orgs/:orgId/events
//
//  GET / → stream SSE (text/event-stream)
//
//  El cliente abre un EventSource con su Bearer token como
//  query param (EventSource no soporta custom headers):
//    new EventSource('/orgs/{orgId}/events?token={accessToken}')
//
//  Eventos emitidos:
//    - job:updated    { id, status, type, ... }
//    - notification   { id, type, title, body, ... }
//    - connected      { userId, timestamp }
// ═══════════════════════════════════════════════════════════════
import { verifyAccessToken } from '../utils/jwt.js';
import { subscribe } from '../services/sse.js';

export default async function eventsRoutes(app) {
  // ─── GET /orgs/:orgId/events ───────────────────────────────
  // Auth via query param (EventSource limitation)
  app.get('/', async (request, reply) => {
    const { orgId } = request.params;
    const token = request.query.token || request.headers.authorization?.slice(7);

    if (!token) {
      return reply.status(401).send({ error: { message: 'Missing token', code: 'NO_TOKEN' } });
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return reply.status(401).send({ error: { message: 'Invalid token', code: 'INVALID_TOKEN' } });
    }

    if (payload.orgId !== orgId) {
      return reply.status(403).send({ error: { message: 'Org mismatch', code: 'ORG_MISMATCH' } });
    }

    // ─── Set up SSE stream ────────────────────────────────────
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',        // nginx
      'Access-Control-Allow-Origin': '*', // CORS para SSE
    });

    // Enviar evento inicial de conexión
    const connectMsg = `event: connected\ndata: ${JSON.stringify({
      userId: payload.userId,
      timestamp: new Date().toISOString(),
    })}\n\n`;
    reply.raw.write(connectMsg);

    // Registrar en el SSE manager
    const cleanup = subscribe(orgId, reply, payload.userId);

    // Cleanup al cerrar la conexión
    request.raw.on('close', cleanup);
    request.raw.on('error', cleanup);

    // No terminar el reply — se mantiene abierto como stream
    // Fastify necesita que marquemos el reply como "sent" para no
    // cerrar automáticamente la conexión
    reply.hijack();
  });
}
