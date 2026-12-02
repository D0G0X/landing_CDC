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

- Coordinación: arquitectura, base de datos, contratos, integración y revisión.
- David: eventos y galerías.
- Stalin: cotizaciones.
- Dereck: reseñas.
- Alan: panel administrativo y dashboard.

## Comandos

```bash
pnpm dev
pnpm typecheck
pnpm build
```
