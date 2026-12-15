# Migraciones Supabase

El esquema inicial fue ejecutado desde SQL Editor. Antes de hacer cambios posteriores, exporta ese esquema como primera migración versionada o reproduce el SQL que el equipo aprobó en el prompt maestro. No ejecutes de nuevo una migración inicial sobre el proyecto ya preparado sin revisar conflictos.

Usa nombres cronológicos: `YYYYMMDDHHMMSS_descripcion.sql`. En un entorno nuevo, aplica todas las migraciones en orden y luego verifica tablas, índices, triggers y políticas RLS.
