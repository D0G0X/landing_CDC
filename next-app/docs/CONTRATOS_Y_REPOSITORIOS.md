# Contratos y repositorios

Los contratos viven en `src/domain/repositories`. Cada operación devuelve entidades de negocio, nunca filas crudas del proveedor.

- `EventsRepository`: listado publicado y búsqueda publicada por slug.
- `EventImagesRepository`: galería ordenada por evento.
- `QuotationsRepository` recibe las solicitudes del formulario público. `AdminQuotationsRepository` permite listarlas por estado y actualizar el estado y las notas comprobando la versión leída.
- `ReviewsRepository`: envío pendiente y moderación administrativa.
- `AdminUsersRepository`: comprobar existencia, estado activo y rol del usuario Clerk.
- `FileStorageProvider`: cargar, eliminar y resolver URL pública de imágenes WebP.

Los adaptadores viven en infraestructura. El contenedor construye la implementación del entorno; evitar instanciación directa desde UI.
