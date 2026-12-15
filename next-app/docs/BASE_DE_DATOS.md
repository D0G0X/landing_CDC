# Esquema de datos de pruebas

El proyecto Supabase se usa como entorno temporal de PostgreSQL y Storage. El esquema original incluye `events`, `event_images`, `quotations`, `reviews` y `admin_users`; `20261215000000_ccp_platform_expansion.sql` amplía el modelo para CCP.

## Módulos y relaciones

- **Eventos:** `events` y `event_images`. Las imágenes pertenecen a un evento y conservan `storage_path`, texto alternativo, orden y portada. Próximos eventos requieren `is_confirmed`; eventos pasados publicados forman el archivo histórico.
- **Espacios:** `spaces`, `space_images`, `space_capacities`, `space_documents`. La capacidad pública solo debe mostrar filas verificadas con una nota de fuente.
- **Catálogo:** `services`, `event_types`, `event_spaces`. No introducir precios ni capacidades no confirmados.
- **Cotizaciones:** `quotations`, `quotation_spaces`, `quotation_services`, `quotation_status_history`. Las cotizaciones no reservan fecha ni bloquean el calendario.
- **Reseñas:** `reviews`; la aprobación editorial y la verificación de procedencia son condiciones separadas para la publicación.
- **Operación:** `visits`, `calendar_entries`. La agenda operativa es privada. La función transaccional valida solapamientos por espacio, incluidos montaje y desmontaje.
- **Administración:** `admin_users` vincula Clerk con roles autorizados; no almacena contraseñas.

## Seguridad y estados

Las rutas públicas consultan solo contenido publicado, público y autorizado. RLS protege las tablas y Storage; Nest utiliza credenciales de servidor después de validar el usuario y su rol. Los formularios públicos validan campos en el servidor, limitan reenvíos y emplean claves de idempotencia.

Estados principales: eventos/espacios/servicios `draft`, `published`, `hidden`; cotizaciones `received`, `reviewing`, `quoted`, `accepted`, `rejected`, `closed`; reseñas `pending`, `approved`, `rejected` más verificación separada; visitas y agenda tienen sus flujos operativos documentados en la migración.

Consulta el SQL versionado para claves, índices, políticas y funciones transaccionales. La migración ampliada aún debe aplicarse manualmente al proyecto de pruebas antes de usar sus módulos dependientes.
