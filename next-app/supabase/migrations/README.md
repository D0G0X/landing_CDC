# Migraciones Supabase

El esquema inicial fue ejecutado desde SQL Editor. Antes de hacer cambios posteriores, exporta ese esquema como primera migración versionada o reproduce el SQL que el equipo aprobó en el prompt maestro. No ejecutes de nuevo una migración inicial sobre el proyecto ya preparado sin revisar conflictos.

La migración `private_event_gallery` conserva los archivos y cambia la visibilidad de `event-gallery` a privada. Coordina su aplicación con la versión de Next.js que sirve las imágenes a través de sus propias rutas.

Usa nombres cronológicos: `YYYYMMDDHHMMSS_descripcion.sql`. En un entorno nuevo, aplica todas las migraciones en orden y luego verifica tablas, índices, triggers y políticas RLS.
