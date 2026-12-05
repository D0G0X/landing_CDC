# Guía de desarrollo colaborativo

## Ramas y entregas

- `main`: versión estable.
- `develop`: integración del equipo.
- `feature/nombre-modulo`: trabajo de una tarea.
- Abrir Pull Request a `develop`; no empujar trabajo directo a `main`.

## Acuerdos

- No duplicar tipos, rutas ni lógica de proveedor.
- Las páginas llaman casos de uso; los casos de uso reciben repositorios por contrato.
- Validar entrada en servidor además de validación visual.
- No subir `.env.local`, credenciales, archivos personales ni bases locales.
- Mantener los módulos asignados desacoplados y coordinar cambios de contratos por PR.

## Reparto acordado

- David: autenticación y permisos (Clerk, conexión a PostgreSQL/Supabase y protección de `/admin`).
- Stalin: eventos y galería (registro, edición, publicación e imágenes).
- Dereck: cotizaciones (formulario público y gestión en `/admin`).
- Alan: reseñas (envío público y moderación en `/admin`).

## Uso del guard administrativo en `/admin`

- En Server Components o páginas de `/admin`: `const admin = await requireAdminPage()` desde `@/lib/admin-guard`.
- En Server Actions o Route Handlers privados: `const admin = await requireAdminAction()` (o `requireAdminAction(["admin"])` si es exclusivo de rol `admin`).
- No confiar solo en el diseño ni en `middleware.ts`: cada mutación administrativa debe llamar a `requireAdminAction()`.

## Comandos

```bash
pnpm dev
pnpm typecheck
pnpm build
```
