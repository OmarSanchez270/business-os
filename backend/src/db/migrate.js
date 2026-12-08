// ═══════════════════════════════════════════════════════════════
//  MIGRATE — Runner de migraciones SQL
//  Lee todos los archivos .sql de migrations/ y los corre en orden,
//  registrando cada uno en una tabla schema_migrations.
// ═══════════════════════════════════════════════════════════════
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, query, transaction, close } from './pool.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = join(__dirname, 'migrations');

async function ensureMigrationsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename     VARCHAR(255) PRIMARY KEY,
      executed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function getExecutedMigrations() {
  const result = await query('SELECT filename FROM schema_migrations ORDER BY filename');
  return new Set(result.rows.map((r) => r.filename));
}

async function runMigration(filename) {
  const filepath = join(MIGRATIONS_DIR, filename);
  const sql = await readFile(filepath, 'utf-8');

  console.log(`[migrate] Running ${filename}...`);
  await transaction(async (client) => {
    await client.query(sql);
    await client.query(
      'INSERT INTO schema_migrations (filename) VALUES ($1)',
      [filename]
    );
  });
  console.log(`[migrate] ✓ ${filename}`);
}

async function main() {
  try {
    await ensureMigrationsTable();
    const executed = await getExecutedMigrations();

    const files = (await readdir(MIGRATIONS_DIR))
      .filter((f) => f.endsWith('.sql'))
      .sort();

    const pending = files.filter((f) => !executed.has(f));

    if (pending.length === 0) {
      console.log('[migrate] No pending migrations. Up to date.');
      return;
    }

    console.log(`[migrate] ${pending.length} pending migration(s):`);
    for (const filename of pending) {
      await runMigration(filename);
    }

    console.log(`[migrate] ✓ All migrations completed.`);
  } catch (err) {
    console.error('[migrate] Error:', err.message);
    process.exit(1);
  } finally {
    await close();
  }
}

main();
