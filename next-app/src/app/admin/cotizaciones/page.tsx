import Link from "next/link"
import { statuses, isStatus } from "@/application/quotations/validation"
import { requireAdminPage } from "@/lib/admin-guard"
import { getAdminQuotationsRepository } from "@/infrastructure/container"
import { RequestForm } from "../../cotizaciones/request-form"
import { updateQuotation } from "./actions"
import { confirmQuotationReservation } from "./actions"
import { nestJson } from "@/infrastructure/api/nest-api-client"

const limit = 20
const date = new Intl.DateTimeFormat("es-EC", { dateStyle: "medium", timeZone: "America/Guayaquil" })

export default async function QuotationsPage({ searchParams }: {
  searchParams: Promise<{ estado?: string, pagina?: string }>
}) {
  await requireAdminPage()
  const params = await searchParams
  const status = isStatus(params.estado) ? params.estado : undefined
  const requested = Number(params.pagina)
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= 100000000 ? requested : 1
  const pageUrl = (n: number) => "/admin/cotizaciones?pagina=" + n + (status ? "&estado=" + status : "")
  const result = await getAdminQuotationsRepository().list(page, limit, status).catch(() => null)
  const spaces = await nestJson<Array<{id:string;name:string}>>("spaces/admin/list",{},true).catch(()=>[])
  return <section className="section">
    <h1>Solicitudes de cotización</h1>
    <form className="quotation-filter">
      <label>Filtrar por estado<select name="estado" defaultValue={status ?? ""}>
        <option value="">Todos los estados</option>
        {Object.entries(statuses).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
      <button className="btn btn-secondary">Filtrar</button>
    </form>
    {!result ? <p role="alert">No se pudieron cargar las solicitudes. Vuelve a intentarlo.</p> : <>
      <p>{result.total} solicitudes</p>
      {!result.items.length && <p className="empty">No hay solicitudes en esta página.</p>}
      {result.items.map(q => <details className="quotation-entry" key={q.id}>
        <summary>{q.trackingReference} · {q.fullName} · {q.eventType} · {statuses[q.status]} · {date.format(new Date(q.createdAt))}</summary>
        <p><strong>Contacto</strong> · {q.email} · {q.phone}{q.organization && " · " + q.organization}</p>
        <p>Montaje: {q.setupDate ?? "Por definir"} · Evento: {q.eventDate ?? "Por definir"} al {q.eventEndDate ?? q.eventDate ?? "Por definir"} · Desmontaje: {q.teardownDate ?? "Por definir"}</p>
        <p>Asistentes: {q.estimatedAttendees ?? "Por definir"}</p>
        <p>Espacios solicitados: {(q.requestedSpaces ?? []).map((item: any) => item.space?.name ?? item.spaceId).join(", ") || "Por coordinar"}</p>
        <p>Servicios solicitados: {(q.requestedServices ?? []).map((item: any) => item.service?.name ?? item.serviceId).join(", ") || "Ninguno indicado"}</p>
        <p className="quotation-description">{q.description || "Sin descripción adicional."}</p>
        {q.specialRequirements && <p><strong>Requerimientos especiales:</strong> {q.specialRequirements}</p>}
        <RequestForm action={updateQuotation.bind(null, q.id, q.updatedAt)} label="Guardar cambios">
          <label>Estado<select name="status" defaultValue={q.status} key={q.status}>
            {Object.entries(statuses).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select></label>
          <label>Notas internas<textarea key={q.updatedAt} name="notes" defaultValue={q.adminNotes ?? ""} rows={3} maxLength={4000} /></label>
        </RequestForm>
        {q.status==="accepted"&&<div className="admin-card"><h3>Confirmar reserva</h3><p className="muted">Esto creará un bloqueo en el calendario operativo. La solicitud por sí sola no reserva el espacio.</p><RequestForm action={confirmQuotationReservation.bind(null,q.id)} label="Confirmar y bloquear agenda">
          <label>Espacio<select name="spaceId" required defaultValue=""><option value="" disabled>Selecciona un espacio</option>{(q.requestedSpaces?.length?q.requestedSpaces.map((item:any)=>({id:item.spaceId,name:item.space?.name??item.spaceId})):spaces).map((space:any)=><option key={space.id} value={space.id}>{space.name}</option>)}</select></label>
          <label>Inicio de ocupación (montaje)<input name="startsAt" type="datetime-local" required defaultValue={(q.setupDate?`${q.setupDate}T${q.setupTime?.slice(0,5)??"08:00"}`:q.eventDate?`${q.eventDate}T${q.eventStartTime?.slice(0,5)??"09:00"}`:"")}/></label>
          <label>Fin de ocupación (desmontaje)<input name="endsAt" type="datetime-local" required defaultValue={(q.teardownDate?`${q.teardownDate}T${q.teardownTime?.slice(0,5)??"18:00"}`:q.eventEndDate?`${q.eventEndDate}T${q.eventEndTime?.slice(0,5)??"17:00"}`:q.eventDate?`${q.eventDate}T${q.eventEndTime?.slice(0,5)??"17:00"}`:"")}/></label>
        </RequestForm></div>}
      </details>)}
      <nav className="quotation-pages" aria-label="Páginas de solicitudes">
        {page > 1 && <Link href={pageUrl(page - 1)}>← Anterior</Link>}
        {result.total > page * limit && <Link href={pageUrl(page + 1)}>Siguiente →</Link>}
      </nav>
    </>}
  </section>
}
