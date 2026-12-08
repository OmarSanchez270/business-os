// ═══════════════════════════════════════════════════════════════
//  ERROR HANDLER — Convierte errores a respuestas JSON consistentes
// ═══════════════════════════════════════════════════════════════
import { AppError } from '../utils/errors.js';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function errorHandler(error, request, reply) {
  // Errores de validación con Zod
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        issues: error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      },
    });
  }

  // Errores propios de la app
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        ...(error.issues && { issues: error.issues }),
      },
    });
  }

  // Errores de Postgres comunes
  if (error.code === '23505') { // unique violation
    return reply.status(409).send({
      error: {
        code: 'CONFLICT',
        message: 'Resource already exists',
        detail: env.isDevelopment ? error.detail : undefined,
      },
    });
  }

  if (error.code === '23503') { // foreign key violation
    return reply.status(400).send({
      error: {
        code: 'INVALID_REFERENCE',
        message: 'Referenced resource does not exist',
      },
    });
  }

  // Errores de Fastify built-in (validación de schema, rate limit, etc.)
  if (error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code || 'CLIENT_ERROR',
        message: error.message,
      },
    });
  }

  // Error inesperado del servidor
  request.log.error(error, 'Unhandled error');
  return reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: env.isProduction ? 'Internal server error' : error.message,
      ...(env.isDevelopment && { stack: error.stack }),
    },
  });
}
