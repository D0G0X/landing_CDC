# Base de datos de pruebas

El esquema inicial se ejecutó manualmente en Supabase y contiene `events`, `event_images`, `quotations`, `reviews` y `admin_users`. El SQL aprobado por el equipo es la referencia. Antes de cambiarlo, crear una migración versionada en `supabase/migrations` y documentar el cambio.

## Relaciones y reglas

- `event_images.event_id → events.id` con borrado en cascada.
- `event_images.storage_path` identifica el objeto del bucket; no almacenar URLs duplicadas.
- Índice parcial limita la portada a una imagen por evento.
- Solo eventos publicados y sus galerías asociadas se leen públicamente. El bucket privado `event-gallery` conserva sus rutas. Next.js sirve cada imagen a través de una ruta que comprueba el evento y el estado de publicación.
- La galería modifica metadatos mediante una función reservada al cliente de servidor. El orden, la portada y la autorización por estado se comprueban bajo un bloqueo por evento.
- Cotizaciones nuevas empiezan en `received`; reseñas empiezan en `pending`.
- La migración `20261211010000_quotation_public_fields.sql` limita la inserción pública a los campos del formulario. El estado, las notas internas y las marcas de tiempo quedan reservados al servidor y a la base.
- `admin_users.clerk_user_id` identifica al usuario Clerk; no se guardan contraseñas.

## Estados

- Eventos: `draft`, `published`, `hidden`. Los editores gestionan borradores. Los administradores pueden publicar, ocultar y volver a publicar. La publicación requiere una portada y se ejecuta con el mismo bloqueo por evento que las mutaciones de galería.
- Cotizaciones: `received`, `reviewing`, `quoted`, `accepted`, `rejected`, `closed`.
- Reseñas: `pending`, `approved`, `rejected`.

Las operaciones administrativas requieren autorización comprobada en servidor. No basta con ocultar enlaces o proteger el diseño del panel.
