# Plan para retirar Supabase

Supabase es temporal para pruebas; no escribir acceso al proveedor fuera de sus adaptadores. Clerk está fuera del alcance de esta migración de datos.

1. **Módulos actuales:** eventos y galerías usan `SupabaseEventsRepository`, los archivos usan `SupabaseStorageProvider` y las cotizaciones usan `SupabaseQuotationsRepository`. El acceso administrativo se comprueba con `SupabaseAdminUsersRepository`. Reseñas está pendiente.
2. **Contratos estables:** `EventsRepository`, `EventImagesRepository`, `QuotationsRepository`, `ReviewsRepository`, `AdminUsersRepository`, `FileStorageProvider`.
3. **Implementaciones a sustituir:** adaptadores en `src/infrastructure/database/supabase` y `src/infrastructure/storage/supabase`.
4. **Datos:** exportar eventos, imágenes, solicitudes, reseñas y relación del usuario admin con su identidad externa; validar conteos antes/después.
5. **Archivos:** copiar objetos del bucket `event-gallery`, conservar rutas o transformar referencias en una migración y comprobar que cada fila resuelve a un objeto.
6. **Variables:** cambiar URL, claves y cualquier configuración de storage. Mantener secretos únicamente en el servidor.
7. **Verificación:** pruebas de contrato para cada adaptador, consulta pública, operaciones administrativas, formularios y revisión manual de imágenes.

El proveedor sustituto no está definido y no se implementa hasta que el equipo lo decida.
