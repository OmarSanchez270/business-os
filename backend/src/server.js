// ═══════════════════════════════════════════════════════════════
//  BUSINESS OS — BACKEND SERVER
//  Fastify + PostgreSQL + Redis + JWT auth multi-tenant
// ═══════════════════════════════════════════════════════════════
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

import { env } from './config/env.js';
import { ping as dbPing, close as dbClose } from './db/pool.js';
import { errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.js';
import orgRoutes from './routes/orgs.js';
import moduleRoutes from './routes/modules.js';
import financeRoutes from './routes/finance.js';
import intelligenceRoutes from './routes/intelligence.js';
import jobsRoutes from './routes/jobs.js';
import notificationsRoutes from './routes/notifications.js';
import auditRoutes from './routes/audit.js';
import userRoutes from './routes/users.js';
import eventsRoutes from './routes/events.js';
import exportRoutes from './routes/export.js';
import importRoutes from './routes/import.js';
import adminRoutes from './routes/admin.js';
import multipart from '@fastify/multipart';
import { startHeartbeat, stopHeartbeat, getStats as sseStats } from './services/sse.js';
import { startRunner, stopRunner } from './services/jobs/runner.js';
import { startScheduler, stopScheduler } from './services/jobs/scheduler.js';

async function buildServer() {
  const app = Fastify({
    logger: env.isDevelopment
      ? {
          transport: {
            target: 'pino-pretty',
            options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
          },
          level: 'info',
        }
      : { level: 'info' },
    trustProxy: true,
  });

  // ─── Middleware globales ───────────────────────────────────
  // El API solo responde JSON (no sirve HTML), así que un CSP restrictivo
  // no rompe nada y agrega defensa en profundidad. El frontend lo sirve
  // Vite por separado, con su propio origen, sin verse afectado por esto.
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  // CORS: en producción usa la lista del env (CSV).
  // En dev acepta cualquier http://localhost:<port> y http://127.0.0.1:<port>
  // para que Vite pueda usar puertos alternativos sin romper nada.
  const allowedOrigins = env.corsOrigin.split(',').map((o) => o.trim()).filter(Boolean);
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // Same-origin / curl
      if (allowedOrigins.includes(origin)) return cb(null, true);
      if (env.isDevelopment && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return cb(null, true);
      }
      // Permitir ngrok y otros tunnels en dev
      if (env.isDevelopment && /\.(ngrok-free\.dev|ngrok\.io|loca\.lt)$/.test(origin)) {
        return cb(null, true);
      }
      return cb(new Error(`CORS: origin ${origin} not allowed`), false);
    },
    credentials: true,
  });

  // Rate limit: en producción 200/min es razonable; en dev necesitamos
  // mucho más porque la hidratación inicial pega 80+ endpoints en
  // paralelo y los hot-reloads de Vite multiplican eso.
  await app.register(rateLimit, {
    max: env.isDevelopment ? 2000 : 200,
    timeWindow: '1 minute',
    // skipOnError quedaba en true: si el store fallaba, TODO request pasaba
    // sin límite (bypass). El store es in-memory y no falla, así que en false
    // no hay impacto funcional y cerramos el bypass.
    skipOnError: false,
  });

  // ─── Multipart (file uploads) ───────────────────────────────
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  });

  // ─── Error handler ──────────────────────────────────────────
  app.setErrorHandler(errorHandler);

  // ─── Health check ───────────────────────────────────────────
  app.get('/health', async () => {
    const dbTime = await dbPing().catch(() => null);
    return {
      ok: true,
      service: 'bizos-backend',
      timestamp: new Date().toISOString(),
      db: dbTime ? 'connected' : 'disconnected',
      sse: sseStats(),
    };
  });

  app.get('/', async () => ({
    name: 'Business OS API',
    version: '1.0.0',
    docs: '/health for status',
  }));

  // ─── Rutas ──────────────────────────────────────────────────
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(orgRoutes, { prefix: '/orgs' });
  await app.register(moduleRoutes, { prefix: '/orgs/:orgId/modules' });
  await app.register(financeRoutes, { prefix: '/orgs/:orgId/finance' });
  await app.register(intelligenceRoutes, { prefix: '/orgs/:orgId/intelligence' });
  await app.register(jobsRoutes, { prefix: '/orgs/:orgId/jobs' });
  await app.register(notificationsRoutes, { prefix: '/orgs/:orgId/notifications' });
  await app.register(auditRoutes, { prefix: '/orgs/:orgId/audit' });
  await app.register(userRoutes, { prefix: '/orgs/:orgId/users' });
  await app.register(eventsRoutes, { prefix: '/orgs/:orgId/events' });
  await app.register(exportRoutes, { prefix: '/orgs/:orgId/export' });
  await app.register(importRoutes, { prefix: '/orgs/:orgId/import' });
  await app.register(adminRoutes, { prefix: '/admin' });

  return app;
}

async function start() {
  const app = await buildServer();

  try {
    await app.listen({ port: env.port, host: env.host });
    app.log.info(`BizOS API listening on ${env.host}:${env.port}`);
    app.log.info(`Environment: ${env.nodeEnv}`);
    app.log.info(`CORS origin: ${env.corsOrigin}`);

    // ─── IA Jobs: arrancar runner + scheduler ────────────────
    startRunner(app.log);
    startScheduler(app.log);

    // ─── SSE heartbeat ──────────────────────────────────────
    startHeartbeat();
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async (signal) => {
    app.log.info(`Received ${signal}, shutting down gracefully...`);
    stopHeartbeat();
    stopScheduler();
    stopRunner();
    await app.close();
    await dbClose();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

// Si pino-pretty no está instalado, fallback a logger simple
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});

start();
