# Centro de Convenciones del Pacífico · ULEAM

Aplicación web con Next.js App Router. Next.js entrega la interfaz y las acciones de servidor; NestJS expone la API y concentra el acceso a Supabase. El sitio React/Vite original se conserva en la raíz para referencia y transición visual.

## Requisitos

- Node.js 20.9 o superior y pnpm 9 o superior.
- Proyecto de Supabase para pruebas.
- API NestJS iniciada en `http://localhost:4000/api`.
- Variables de Clerk para autenticación del personal.

## Inicio local

```powershell
cd nest-api
Copy-Item .env.example .env
pnpm install
pnpm dev
```

En otra terminal:

```powershell
cd next-app
Copy-Item .env.example .env.local
pnpm install
pnpm dev
```

Completa los archivos de entorno con credenciales de desarrollo. `SUPABASE_SECRET_KEY` solo va en `nest-api/.env`; nunca la incluyas en Next.js, Vite, el navegador ni Git. Para las rutas públicas, configura `NEXT_PUBLIC_SITE_URL` solo cuando exista un dominio aprobado.

## Migración de base de datos

Las migraciones SQL están en `supabase/migrations`. La ampliación CCP está en `20261215000000_ccp_platform_expansion.sql` y debe revisarse y ejecutarse manualmente en el proyecto Supabase de pruebas antes de usar los módulos nuevos. La aplicación no ejecuta SQL automáticamente. Lee `docs/MIGRACION_SUPABASE.md`; no apliques cambios a producción sin revisión y respaldo.

## Arquitectura

- `src/domain`: entidades y contratos de repositorio.
- `src/application`: casos de uso y validaciones.
- `src/infrastructure/api`: adaptadores HTTP hacia NestJS.
- `src/app`: páginas, acciones de servidor y componentes Next.
- `../nest-api/src`: controladores, servicios y conexión con Supabase/Clerk.
- `supabase/migrations`: esquema versionado.

La interfaz pública incluye inicio, conócenos, espacios, eventos, servicios, explora y contacto. Administración protegida por Clerk ofrece gestión de eventos e imágenes, espacios, servicios, cotizaciones, reseñas, visitas, calendario y usuarios permitidos. En `/eventos`, los encuentros realizados se conservan en el archivo; los próximos solo se muestran cuando están confirmados.

## Verificación local

```powershell
pnpm typecheck
pnpm build
```

Ejecuta cada comando dentro de `next-app` o `nest-api` según el paquete. Revisa `docs/GUIA_DE_DESARROLLO.md` y `docs/DATOS_PENDIENTES.md` para limitaciones y datos que la institución debe confirmar.

## Importar fotos del archivo de eventos

Coloca cada evento en una subcarpeta de `RECURSOSEVENT` en la raíz del repositorio. Ejecuta `pnpm events:import` desde `next-app`; el script procesa JPG/JPEG/PNG/WebP a WebP optimizado y actualiza el manifiesto público de archivo fotográfico. No inventa fecha, sede ni descripción institucional. Estos cuatro eventos locales sirven para la galería pública y aún no son registros administrables de Supabase; su alta en la base y su publicación oficial requieren revisar esos datos y usar el flujo de administración.
