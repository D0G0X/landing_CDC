import Link from "next/link"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { createCalendarEntry, cancelCalendarEntry } from "./actions"

export const dynamic = "force-dynamic"
type CalendarEntry = { id:string; space_id:string|null; entry_type:string; status:string; starts_at:string; ends_at:string; title:string; notes:string|null; spaces?:{name:string}|null }
const types = { event:"Evento confirmado", reservation:"Reserva autorizada", setup:"Montaje", teardown:"Desmontaje", block:"Bloqueo", maintenance:"Mantenimiento", other:"Otro compromiso" }
const dateTime = new Intl.DateTimeFormat("es-EC", { dateStyle:"medium", timeStyle:"short", timeZone:"America/Guayaquil" })

export default async function AdminCalendarPage() {
  await requireAdminPage()
  let entries: CalendarEntry[] | null = null
  let spaces: Array<{id:string;name:string}> = []
  try { entries = await nestJson("calendar/admin", {}, true) } catch { /* API no disponible */ }
  try { spaces = await nestJson("spaces/admin/list", {}, true) } catch { /* Sin espacios todavía */ }
  return <section className="section"><p className="eyebrow eyebrow-dash">Uso interno · Manta (UTC−5)</p><h1 className="admin-heading">Calendario <em>operativo.</em></h1>
    <p className="lead">Incluye únicamente compromisos confirmados, bloqueos operativos, montaje y desmontaje. Las solicitudes de cotización pendientes no bloquean espacios.</p>
    <div className="admin-card"><h2>Registrar compromiso</h2><RequestForm action={createCalendarEntry} label="Añadir al calendario">
      <label>Título<input name="title" required maxLength={180}/></label>
      <label>Tipo<select name="entryType" defaultValue="block">{Object.entries(types).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <label>Espacio (opcional)<select name="spaceId" defaultValue=""><option value="">Compromiso general</option>{spaces.map((space)=><option key={space.id} value={space.id}>{space.name}</option>)}</select></label>
      <label>Inicio<input name="startsAt" type="datetime-local" required/></label>
      <label>Fin<input name="endsAt" type="datetime-local" required/></label>
      <label>Notas internas<textarea name="notes" maxLength={2000}/></label>
    </RequestForm></div>
    <div className="public-section"><h2>Compromisos registrados</h2>{entries === null ? <p className="empty">No se pudo consultar el calendario.</p> : entries.length === 0 ? <p className="empty">No hay compromisos operativos.</p> : <div className="admin-grid">{entries.map((entry)=><article className="admin-card" key={entry.id}>
      <p className="eyebrow">{types[entry.entry_type as keyof typeof types] ?? entry.entry_type} · {entry.status}</p><h3>{entry.title}</h3><p>{dateTime.format(new Date(entry.starts_at))} – {dateTime.format(new Date(entry.ends_at))}</p><p>{entry.spaces?.name ?? "General"}</p>{entry.notes && <p className="muted">{entry.notes}</p>}
      {entry.status !== "cancelled" && <form action={cancelCalendarEntry}><input type="hidden" name="id" value={entry.id}/><button className="btn btn-secondary" type="submit">Cancelar compromiso</button></form>}
    </article>)}</div>}</div>
    <p className="public-note">La comprobación de solapamientos se ejecuta en una transacción en la base de datos. Las entradas confirmadas no pueden ocupar el mismo espacio durante periodos coincidentes, incluido montaje y desmontaje.</p>
  </section>
}
