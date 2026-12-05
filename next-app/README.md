# CCU ULEAM · Aplicación Next.js

Base nueva para migrar gradualmente el sitio Vite hacia Next.js App Router. La aplicación anterior permanece en la raíz del repositorio y no se modifica.

## Requisitos

- Node.js 20.9 o superior.
- pnpm 9 o superior.
- Proyecto de pruebas Supabase con el esquema SQL del prompt maestro aplicado.

## Inicio local

```bash
cd next-app
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Configura en `.env.local` la URL y publishable key del proyecto Supabase. `.env.local` está excluido de Git.

## Arquitectura

- `src/domain`: entidades y contratos independientes de proveedores.
- `src/application`: casos de uso que orquestan el dominio.
- `src/infrastructure`: adaptadores concretos de Supabase y Storage.
- `src/app`: rutas y presentación de Next.js App Router.
- `supabase/migrations`: cambios versionados del esquema de pruebas.
- `docs`: decisiones, contratos y guías del equipo.

Los componentes de presentación no consultan Supabase directamente. Los servicios reciben contratos; las implementaciones del proveedor quedan en infraestructura para facilitar una futura sustitución.

## Estado actual

- Inicio Next.js y consulta de eventos publicados desde el repositorio Supabase.
- Contratos de eventos, fotos, cotizaciones, reseñas, usuarios admin, autenticación y Storage.
- Autenticación con Clerk (`middleware.ts`, `/sign-in`, `/acceso-denegado`) y protección de `/admin` validada contra `admin_users` en PostgreSQL/Supabase (`requireAdminPage` / `requireAdminAction`).
- No se modifica ni se elimina la aplicación Vite existente.
- La home de `next-app` es un esqueleto provisional de migración; el diseño final sigue en la app Vite (raíz).
- Si ves "Evento de prueba" en la home, es una fila temporal en `events` de Supabase que debe borrarse o pasarse a `draft`.

Consulta `docs/` para el modelo de datos y el plan de migración.
