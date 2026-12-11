import Link from "next/link"
import { statuses, isStatus } from "@/application/quotations/validation"
import { requireAdminPage } from "@/lib/admin-guard"
import { getAdminQuotationsRepository } from "@/infrastructure/container"
import { RequestForm } from "../../cotizaciones/request-form"
import { updateQuotation } from "./actions"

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
        <summary>{q.fullName} · {q.eventType} · {statuses[q.status]} · {date.format(new Date(q.createdAt))}</summary>
        <p><strong>Contacto</strong> · {q.email} · {q.phone}{q.organization && " · " + q.organization}</p>
        <p>Fecha tentativa: {q.eventDate ?? "Por definir"} · Asistentes: {q.estimatedAttendees ?? "Por definir"}</p>
        <p className="quotation-description">{q.description}</p>
        <RequestForm action={updateQuotation.bind(null, q.id, q.updatedAt)} label="Guardar cambios">
          <label>Estado<select name="status" defaultValue={q.status} key={q.status}>
            {Object.entries(statuses).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select></label>
          <label>Notas internas<textarea key={q.updatedAt} name="notes" defaultValue={q.adminNotes ?? ""} rows={3} maxLength={4000} /></label>
        </RequestForm>
      </details>)}
      <nav className="quotation-pages" aria-label="Páginas de solicitudes">
        {page > 1 && <Link href={pageUrl(page - 1)}>← Anterior</Link>}
        {result.total > page * limit && <Link href={pageUrl(page + 1)}>Siguiente →</Link>}
      </nav>
    </>}
  </section>
}
