// ═══════════════════════════════════════════════════════════════
//  ENV — Carga y valida variables de entorno
// ═══════════════════════════════════════════════════════════════
import 'dotenv/config';

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function optional(name, fallback) {
  return process.env[name] ?? fallback;
}

// Secret crítico (JWT). En producción es OBLIGATORIO y debe ser largo.
// En desarrollo permite un fallback para no frenar el flujo local, pero avisa.
function secret(name, devFallback) {
  const value = process.env[name];
  const isProd = process.env.NODE_ENV === 'production';

  if (value && value.length >= 32) return value;

  if (isProd) {
    throw new Error(
      `SECURITY: ${name} debe estar definido en producción con al menos 32 caracteres aleatorios. ` +
      `Genera uno con: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`,
    );
  }

  console.warn(
    `[env] ADVERTENCIA: ${name} no definido o muy corto — usando fallback de DESARROLLO. ` +
    `NUNCA uses esto en producción.`,
  );
  return devFallback;
}

export const env = {
  nodeEnv: optional('NODE_ENV', 'development'),
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',

  port: parseInt(optional('PORT', '4000'), 10),
  host: optional('HOST', '0.0.0.0'),

  corsOrigin: optional('CORS_ORIGIN', 'http://localhost:5173'),

  databaseUrl: required('DATABASE_URL', 'postgresql://bizos:bizos_dev@localhost:5432/bizos'),
  redisUrl: optional('REDIS_URL', 'redis://localhost:6379'),

  jwt: {
    accessSecret: secret('JWT_ACCESS_SECRET', 'dev_access_secret_change_in_production_64_chars_minimum_xxxxxxxxxxxxxxx'),
    refreshSecret: secret('JWT_REFRESH_SECRET', 'dev_refresh_secret_change_in_production_64_chars_minimum_xxxxxxxxxxxxx'),
    accessExpires: optional('JWT_ACCESS_EXPIRES', '15m'),
    refreshExpires: optional('JWT_REFRESH_EXPIRES', '7d'),
  },

  bcryptRounds: parseInt(optional('BCRYPT_ROUNDS', '10'), 10),

  anthropicApiKey: optional('ANTHROPIC_API_KEY', ''),

  // Emails con acceso al panel de activación de planes (dueño de la
  // plataforma). CSV en la env var; comparación case-insensitive.
  // NO es editable desde la UI a propósito — solo por despliegue.
  platformAdminEmails: optional('PLATFORM_ADMIN_EMAILS', '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};
