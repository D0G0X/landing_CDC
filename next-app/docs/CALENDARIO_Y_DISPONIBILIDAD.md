# Calendario y disponibilidad

## Vista pública

`/eventos` separa el calendario próximo del archivo histórico. Un evento publicado con fecha pasada permanece en el archivo, aunque todavía no tenga galería; en ese caso la tarjeta informa que faltan fotografías. Eventos futuros solo aparecen en el calendario si están publicados y confirmados. Las fechas se comparan con la zona `America/Guayaquil`.

## Agenda interna

`/admin/calendario` sirve para registrar operaciones confirmadas por espacio. El intervalo contempla preparación, evento y desmontaje; Nest solicita una función PostgreSQL que toma un bloqueo por espacio y crea la entrada únicamente si no existe solapamiento. La respuesta de conflicto debe revisarse antes de proponer otra fecha.

La agenda es interna y no constituye disponibilidad pública ni una reserva automática. Una cotización nueva no bloquea fecha. La aceptación y cualquier vínculo posterior entre cotización y agenda requieren confirmación del equipo responsable.

## Antes de usar

- Aplicar la migración ampliada a la base de pruebas y confirmar que RPC/RLS existen.
- Definir con la institución duración de montaje/desmontaje, horarios, excepciones, estados y responsables.
- Usar la zona local de Manta en la interfaz y almacenar instantes con zona en PostgreSQL.
- Confirmar las fechas y el estado de reserva con el personal; no publicar disponibilidad interna.
