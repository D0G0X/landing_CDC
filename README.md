# Centro de Convenciones ULEAM

Este repositorio conserva el sitio React + Vite existente en la raíz y prepara la nueva aplicación Next.js en `next-app/`.

## Aplicaciones

- **Sitio actual (Vite):** se ejecuta desde la raíz del repositorio con `pnpm dev`.
- **Nueva app (Next.js):** entra a `next-app/`, copia `.env.example` a `.env.local`, configura las variables locales y ejecuta `pnpm install` y `pnpm dev`.

La app Vite se mantiene intacta durante la transición. No se debe borrar ni reemplazar hasta que el equipo complete la migración visual y valide la nueva app.

## Estructura Next.js

La arquitectura, contratos, modelo de datos, migración de proveedor y guía colaborativa están documentados en `next-app/docs/`.

## Seguridad

No subas `.env.local`, claves secretas, contraseñas ni archivos `.env` reales a GitHub. La clave Supabase `NEXT_PUBLIC_*` es pública y requiere políticas RLS. La clave `SUPABASE_SECRET_KEY` es solo para el servidor y nunca debe llevar el prefijo `NEXT_PUBLIC_`.
