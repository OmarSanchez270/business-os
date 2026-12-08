# Business OS

Panel de gestión para pequeñas empresas: finanzas, personal y módulos operativos, con backend multi-organización. Construido con apoyo de Claude.

## Qué incluye

- Frontend en React 18, Vite y Tailwind CSS.
- Backend en Node.js (Fastify) con PostgreSQL y JWT.
- Roles, invitaciones, auditoría, eventos en tiempo real e importación/exportación Excel y PDF.

## Estado del proyecto

Es un MVP. Algunas secciones usan datos simulados y el asistente integrado no debe considerarse listo para producción.

## Instalación

```bash
# Base de datos y Redis
cd backend
docker compose up -d
cp .env.example .env   # cambia los secretos antes de usarlo
npm install
npm run db:migrate
npm run db:seed         # crea datos de demostración (solo local)
npm run dev

# Frontend (en otra terminal, desde la raíz)
npm install
npm run dev
```

## Licencia

MIT
