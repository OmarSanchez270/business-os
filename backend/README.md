# Business OS — Backend API

**Multi-tenant ERP backend** para Business OS. Stack: Fastify + PostgreSQL + Redis + JWT.

---

## Requisitos previos

- **Node.js 18+**
- **Docker Desktop** (para PostgreSQL y Redis locales)
  - Windows: https://www.docker.com/products/docker-desktop/
  - Reiniciar después de instalar (Docker requiere WSL2)

---

## Setup en 5 pasos

### 1. Levantar PostgreSQL + Redis con Docker

Desde la carpeta `backend/`:

```bash
docker compose up -d
```

Esto inicia:
- PostgreSQL 16 en `localhost:5432` (user: `bizos`, pass: `bizos_dev`, db: `bizos`)
- Redis 7 en `localhost:6379`

Verificar:
```bash
docker compose ps
```

> **Bonus**: para abrir pgAdmin en `http://localhost:5050` (admin@bizos.local / admin):
> ```bash
> docker compose --profile tools up -d
> ```

### 2. Variables de entorno

```bash
cp .env.example .env
```

El `.env` ya viene con valores que funcionan para desarrollo local. **En producción** debes generar secrets nuevos para JWT.

### 3. Instalar dependencias

```bash
npm install
```

### 4. Correr migraciones

Crea todas las tablas (orgs, users, sessions, modules, entries, kpis, audit, notifications, import_jobs):

```bash
npm run db:migrate
```

### 5. Seed de datos de prueba (opcional pero recomendado)

```bash
npm run db:seed
```

Crea una org demo + usuario CEO con todos los módulos:

```
Email:    ceo@bizos.demo
Password: Demo1234!
Org slug: bizos-demo
```

### 6. Levantar el servidor

```bash
npm run dev
```

API corriendo en `http://localhost:4000`. Healthcheck:

```bash
curl http://localhost:4000/health
# → { "ok": true, "service": "bizos-backend", "db": "connected" }
```

---

## Endpoints actuales (Phase A)

### Auth
| Método | Path             | Descripción |
|--------|------------------|-------------|
| POST   | `/auth/login`    | Login con email + password → `{ user, org, accessToken, refreshToken }` |
| POST   | `/auth/register` | Crea org + usuario owner |
| POST   | `/auth/refresh`  | Genera nuevo access token usando refresh |
| POST   | `/auth/logout`   | Revoca la sesión |
| GET    | `/auth/me`       | Info del usuario actual (requiere token) |

### Organizations
| Método | Path                  | Descripción |
|--------|-----------------------|-------------|
| GET    | `/orgs/:orgId`        | Info de la org |
| PUT    | `/orgs/:orgId`        | Actualiza settings (owner/admin) |

### Modules (CRUD universal)
| Método | Path                                                       | Descripción |
|--------|------------------------------------------------------------|-------------|
| GET    | `/orgs/:orgId/modules`                                    | Lista módulos (filtra por `?sector=conta`) |
| GET    | `/orgs/:orgId/modules/:module/entries`                    | Lista entries paginado (`?limit=50&offset=0&search=...`) |
| POST   | `/orgs/:orgId/modules/:module/entries`                    | Crea entry (`{ data: {...} }`) |
| GET    | `/orgs/:orgId/modules/:module/entries/:id`                | Detalle |
| PUT    | `/orgs/:orgId/modules/:module/entries/:id`                | Actualiza (merge por default, `{ replace: true }` para reemplazar) |
| DELETE | `/orgs/:orgId/modules/:module/entries/:id`                | Soft delete |
| GET    | `/orgs/:orgId/modules/:module/kpis`                       | KPIs actuales (`?period=current` o `2026-05`) |
| PUT    | `/orgs/:orgId/modules/:module/kpis`                       | Upsert KPIs |

> `:module` puede ser el UUID del módulo o el nombre URL-encoded (ej. `Resumen%20Ejecutivo`).

---

## Ejemplo de uso (con curl)

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:4000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ceo@bizos.demo","password":"Demo1234!"}' \
  | jq -r '.accessToken')

# 2. Mis datos
curl http://localhost:4000/auth/me \
  -H "Authorization: Bearer $TOKEN"

# 3. Listar módulos de Contabilidad
ORG_ID=$(curl -s http://localhost:4000/auth/me \
  -H "Authorization: Bearer $TOKEN" | jq -r '.org.id')

curl "http://localhost:4000/orgs/$ORG_ID/modules?sector=conta" \
  -H "Authorization: Bearer $TOKEN"

# 4. Crear un entry en Resumen Ejecutivo
curl -X POST "http://localhost:4000/orgs/$ORG_ID/modules/Resumen%20Ejecutivo/entries" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"data":{"ingresos":"$16.2M","margenEbitda":31.4,"flujoCaja":"$4.1M","dso":38}}'

# 5. Establecer KPIs del módulo
curl -X PUT "http://localhost:4000/orgs/$ORG_ID/modules/Resumen%20Ejecutivo/kpis" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"values":{"ingresos":"$16.2M","margenEbitda":31.4,"flujoCaja":"$4.1M","dso":38}}'
```

---

## Estructura de carpetas

```
backend/
├── src/
│   ├── server.js              ← entry point (Fastify)
│   ├── config/
│   │   └── env.js             ← validación de env vars
│   ├── db/
│   │   ├── pool.js            ← postgres pool + helpers
│   │   ├── migrate.js         ← runner de migraciones
│   │   ├── seed.js            ← seed de datos demo
│   │   └── migrations/
│   │       └── 001_initial_schema.sql
│   ├── middleware/
│   │   ├── auth.js            ← requireAuth, requireOrgAccess, requireRole
│   │   └── error.js           ← error handler centralizado
│   ├── routes/
│   │   ├── auth.js            ← /auth/*
│   │   ├── orgs.js            ← /orgs/:orgId
│   │   └── modules.js         ← /orgs/:orgId/modules/*
│   ├── services/              ← lógica de negocio
│   │   ├── auth.service.js
│   │   └── module.service.js
│   └── utils/
│       ├── jwt.js             ← sign/verify access + refresh
│       └── errors.js          ← AppError + subclases
├── docker-compose.yml         ← PostgreSQL + Redis + pgAdmin
├── package.json
├── .env.example
└── README.md
```

---

## Comandos útiles

```bash
# Desarrollo
npm run dev                    # con --watch (auto-reload)
npm start                      # producción

# Base de datos
npm run db:migrate             # correr migraciones pendientes
npm run db:seed                # poblar datos demo
docker compose down -v         # borrar todo (datos incluidos)
docker compose logs -f db      # ver logs de postgres

# Inspeccionar DB
docker compose exec db psql -U bizos -d bizos
# Dentro: \dt para listar tablas, \d nombre_tabla para ver estructura
```

---

## Multi-tenancy

Cada request autenticada incluye `orgId` en el JWT. El middleware `requireOrgAccess` valida que el `orgId` del path coincida con el del token, evitando que un usuario de la org A acceda a datos de la org B.

A nivel de DB, todas las tablas tienen `org_id` con FK + cascade delete. En el futuro se puede añadir Row-Level Security de PostgreSQL para defensa en profundidad.

---

## Próximos pasos (Phase B en adelante)

- **Phase B** — Lógica específica de Contabilidad (cálculos automáticos de EBITDA, DSO, FCF, ratios)
- **Phase C** — Sistema de IA con cron jobs (análisis mensual automático)
- **Phase D** — WebSockets para KPIs en tiempo real
- **Phase E** — Integraciones (Meta Ads, Google Ads, SAT/CFDI)
- **Phase F** — Despliegue (Railway/Render)
