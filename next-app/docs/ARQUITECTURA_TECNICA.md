# Arquitectura técnica

## Componentes

```text
Navegador → Next.js (App Router / BFF) → NestJS API → Supabase (PostgreSQL + Storage)
                    │                         │
                 Clerk UI               Clerk JWT + allowlist admin_users
```

- **Next.js:** páginas públicas, renderizado, acciones y rutas proxy. Sus repositorios HTTP están en `src/infrastructure/api`.
- **Dominio y aplicación Next:** entidades, interfaces y validaciones independientes de la interfaz en `src/domain` y `src/application`.
- **NestJS:** validación de solicitudes, reglas de negocio y control de permisos para las operaciones HTTP. Supabase se conecta desde servicios e infraestructura del API.
- **Supabase:** PostgreSQL de pruebas y Storage. Clerk autentica a los administradores; `admin_users` concede roles `admin` o `editor` a identidades existentes.
- **Vite:** aplicación anterior conservada en la raíz como referencia visual. No es el servidor de la nueva aplicación.

## Límite de la independencia del proveedor

La interfaz Next no importa el SDK de Supabase y consume NestJS por contratos HTTP. Sin embargo, varios servicios Nest todavía usan `SupabaseService` directamente. Por ello, la capa de dominio/aplicación de Nest aún no es independiente del proveedor; sustituir Supabase requerirá extraer puertos y adaptadores dentro del API. No se debe describir el backend actual como completamente agnóstico a la base de datos.

## Autorización

Clerk comprueba la sesión en Next y Nest verifica el token en cada ruta administrativa. La allowlist `admin_users` determina si la identidad está activa y su rol. El middleware de Next mejora la navegación, pero no reemplaza la comprobación en el API. Las claves privadas permanecen en variables de servidor.

## Manejo de errores

Las rutas públicas responden con estados vacíos o mensajes sencillos si el API está temporalmente fuera de línea. Los logs del servidor mantienen el contexto técnico; nunca se muestran credenciales ni errores SQL al usuario. Hay que configurar un dominio público aprobado en `NEXT_PUBLIC_SITE_URL` para generar sitemap y URLs canónicas.

## Evolución

La migración Supabase es manual y aditiva. El cambio de proveedor y la extracción de puertos en Nest están pendientes. Consulta `MIGRACION_SUPABASE.md`, `DATOS_PENDIENTES.md` y `PLAN_DE_IMPLEMENTACION.md`.
