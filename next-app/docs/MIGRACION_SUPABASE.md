# Supabase temporal y migraciones

Supabase es el proveedor elegido para pruebas mientras se define la infraestructura final. Las migraciones se versionan en `supabase/migrations`; la aplicación no las ejecuta automáticamente.

## Migración CCP

`20261215000000_ccp_platform_expansion.sql` amplía el esquema inicial con espacios y catálogo, relaciones de cotización, verificación independiente de reseñas, visitas, agenda interna y funciones transaccionales. Es aditiva respecto a las tablas actuales; incluye una normalización limitada de una ubicación por defecto exacta. Revísala con el equipo antes de aplicarla.

Pasos para el responsable del proyecto:

1. Confirmar que apunta al proyecto **de pruebas** correcto y obtener un respaldo/exportación actual.
2. Revisar el SQL completo, las políticas RLS, permisos de funciones, triggers y nombres que ya existan.
3. Ejecutarlo manualmente en el SQL Editor de Supabase de pruebas o con el flujo de migraciones aprobado por el equipo.
4. Verificar que la migración termina sin error y consultar tablas, índices, policies, bucket privado `space-gallery` y RPC creadas.
5. Probar lecturas públicas y mutaciones autenticadas desde la aplicación; confirmar que roles sin permiso reciben rechazo.
6. Cargar registros de prueba no sensibles y comprobar eventos anteriores, galería, cotización y conflictos de calendario.

No ejecutes esta migración sobre producción sin respaldo y aprobación institucional. No compartas claves de servicio en el navegador, capturas ni Git.

## Cambio futuro de proveedor

La capa Next consume Nest por HTTP y no accede a Supabase directamente. En Nest aún hay servicios acoplados a `SupabaseService`; para sustituir Supabase habrá que extraer interfaces de persistencia y almacenamiento, migrar datos y archivos, probar equivalencia y cambiar los adaptadores/configuración. Clerk permanece como proveedor de identidad, separado del motor de datos.
