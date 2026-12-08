// ═══════════════════════════════════════════════════════════════
//  SEED — Datos iniciales para desarrollo
//  Crea: org demo, usuario CEO admin, módulos default por sector
// ═══════════════════════════════════════════════════════════════
import bcrypt from 'bcrypt';
import { query, transaction, close } from './pool.js';
import { env } from '../config/env.js';

// Módulos default por sector (los mismos del frontend)
const DEFAULT_MODULES = {
  ia: [
    'CRM Automático', 'Ventas (Cierres)', 'Agenda Inteligente',
    'Gestión de Leads', 'Inventarios',
  ],
  gestion: [
    'Gestión de Talentos', 'Asistencias', 'Preferencias',
    'Quejas y Solicitudes', 'Capacitación',
  ],
  conta: [
    'Resumen Ejecutivo', 'Estado de Resultados (P&L)', 'Balance General',
    'Flujo de Caja', 'Análisis de Variaciones', 'Indicadores Financieros',
    'Cartera y CxC', 'Deuda y Capital', 'Proyecciones y Forecast',
    'Notas de Gestión',
  ],
  mkt: [
    'Dashboard de Campañas', 'Performance Ads', 'SEO & Orgánico',
    'Redes Sociales', 'Email Marketing', 'Generación de Leads',
    'Content & Branding', 'ROI & Atribución',
  ],
  web: [
    'Activos Digitales', 'Servidores & Cloud', 'Deployments & CI/CD',
    'Seguridad & SSL', 'Monitoreo & Uptime', 'Modificaciones IA',
    'Costos & Recursos',
  ],
  legal: [
    'Revisión de Contratos', 'Cumplimiento',
  ],
};

async function seed() {
  console.log('[seed] Iniciando seed de datos demo...');

  await transaction(async (client) => {
    // 1. Crear org demo
    const orgResult = await client.query(`
      INSERT INTO orgs (slug, name, rfc, plan, settings)
      VALUES ('bizos-demo', 'BizOS Demo Corp', 'XAXX010101000', 'pro', '{"locale": "es-MX", "currency": "MXN"}')
      ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, slug, name
    `);
    const org = orgResult.rows[0];
    console.log(`[seed] ✓ Org: ${org.name} (${org.slug})`);

    // 2. Crear usuario CEO
    const passwordHash = await bcrypt.hash('Demo1234!', env.bcryptRounds);
    const userResult = await client.query(`
      INSERT INTO users (org_id, email, password_hash, name, role)
      VALUES ($1, 'ceo@bizos.demo', $2, 'CEO Demo', 'owner')
      ON CONFLICT (org_id, email) DO UPDATE SET password_hash = EXCLUDED.password_hash
      RETURNING id, email, name, role
    `, [org.id, passwordHash]);
    const user = userResult.rows[0];
    console.log(`[seed] ✓ User: ${user.email} (password: Demo1234!)`);

    // 3. Crear módulos default por sector
    let moduleCount = 0;
    for (const [sector, modules] of Object.entries(DEFAULT_MODULES)) {
      for (const moduleName of modules) {
        await client.query(`
          INSERT INTO modules (org_id, sector, name, config, is_active)
          VALUES ($1, $2, $3, '{}', TRUE)
          ON CONFLICT (org_id, name) DO NOTHING
        `, [org.id, sector, moduleName]);
        moduleCount++;
      }
    }
    console.log(`[seed] ✓ Módulos: ${moduleCount} creados`);
  });

  console.log('[seed] ✓ Seed completado.');
  console.log('');
  console.log('  Login de prueba:');
  console.log('    Email:    ceo@bizos.demo');
  console.log('    Password: Demo1234!');
  console.log('    Org slug: bizos-demo');
  console.log('');
}

seed()
  .catch((err) => {
    console.error('[seed] Error:', err.message);
    process.exit(1);
  })
  .finally(() => close());
