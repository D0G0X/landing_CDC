# Plan de implementación

## Entregado en el código actual

- Base Next.js App Router conectada por HTTP al API NestJS; Vite original conservado.
- Páginas CCP para inicio, conócenos, espacios, eventos, servicios, explora y contacto.
- Archivo histórico separado del calendario de eventos próximos confirmados.
- Flujos de administración para eventos/galerías, espacios, servicios, cotizaciones, reseñas, visitas, calendario y usuarios permitidos.
- Formularios públicos para cotización y solicitud de visita; estado de reseñas con moderación y verificación separadas.
- Archivo fotográfico local para los cuatro eventos de `RECURSOSEVENT`, con 37 fotos WebP, portadas, galerías por evento y páginas de detalle.
- Migración aditiva Supabase con relaciones de catálogo, agenda transaccional, solicitudes y controles de acceso.
- Metadata base, sitemap/robots condicionados a URL oficial, procesamiento WebP y componentes de imagen optimizados en Next.

## Pendiente antes de habilitar en pruebas compartidas

1. Confirmar fechas/sedes y permisos de publicación para las cuatro galerías importadas; no se inventaron datos oficiales.
2. Cargar y validar el contenido institucional restante (ver `DATOS_PENDIENTES.md`).
3. Integrar Clerk cuando el equipo con acceso configure las credenciales y los usuarios administrativos; esta parte queda fuera de esta entrega.
4. Ejecutar flujos de aceptación con credenciales de Clerk y revisar accesibilidad/móvil con el equipo.
5. Definir el entorno de despliegue, dominio y proceso de publicación.

## Estado verificado en esta entrega

- Las migraciones de expansión, auditoría y consistencia de reservas ya están aplicadas en el proyecto Supabase de pruebas.
- El archivo histórico se importó a Supabase: cinco eventos y 44 fotografías. La II Cumbre Mundial Gastronómica está registrada para el 21 de octubre de 2026; su sede está pendiente de confirmar. Los otros cuatro eventos aún requieren fechas/sedes validadas.
- Se completaron en Nest los editores de imágenes de servicios y tipos de evento, confirmación de reservas desde cotizaciones aceptadas, métricas y consulta de auditoría.
- `tsc --noEmit` pasa en `next-app` y `nest-api`; `nest build` pasa. No se ejecutó el build de Next porque el servidor de desarrollo activo comparte la caché `.next`.
- Clerk no se configuró ni se verificaron rutas que dependan de sus credenciales.
- Nest continúa usando `SupabaseService` directamente; extraer puertos/adaptadores sería una mejora arquitectónica futura, no un requisito para estos flujos.

## Criterio de salida

No presentar la aplicación como lista para producción hasta que exista contenido oficial, revisión de seguridad/privacidad, dominio aprobado y pruebas de flujo completas. Esta entrega actualizó el Supabase de pruebas, pero no despliega el sitio ni modifica producción.
