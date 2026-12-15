import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { updateVisit } from "./actions"

export const dynamic = "force-dynamic"
type Visit = { id: string; tracking_reference: string; full_name: string; organization: string | null; email: string; phone: string; visit_type: string; preferred_date: string | null; estimated_visitors: number | null; notes: string; status: string; admin_notes: string | null; created_at: string; updated_at: string }
const labels: Record<string,string> = { received: "Recibida", reviewing: "En revisión", coordinating: "Coordinando", confirmed: "Confirmada", cancelled: "Cancelada", closed: "Cerrada" }
const visitTypeLabels: Record<string,string> = { technical: "Técnica", commercial: "Comercial", institutional: "Institucional", other: "Otra" }

export default async function AdminVisitsPage() {
  await requireAdminPage()
  let result: { items: Visit[]; total: number } | null = null
  try { result = await nestJson("visits/admin", {}, true) } catch { /* API todavía no disponible */ }
  return <section className="section"><p className="eyebrow eyebrow-dash">Solicitudes comerciales</p><h1 className="admin-heading">Visitas <em>por coordinar.</em></h1>
    {!result ? <p role="alert" className="empty">No se pudieron cargar las solicitudes de visita.</p> : <><p>{result.total} solicitudes</p>{result.items.length === 0 ? <p className="empty">Todavía no hay solicitudes.</p> : result.items.map((visit) => <details className="quotation-entry" key={visit.id}>
      <summary>{visit.tracking_reference} · {visit.full_name} · {labels[visit.status] ?? visit.status}</summary>
      <p>{visitTypeLabels[visit.visit_type] ?? visit.visit_type} · {visit.preferred_date ?? "Fecha por coordinar"} · {visit.estimated_visitors ?? "Número de personas por confirmar"}</p>
      <p>{visit.email} · {visit.phone}{visit.organization ? ` · ${visit.organization}` : ""}</p><p>{visit.notes || "Sin observaciones"}</p>
      <RequestForm action={updateVisit} label="Guardar seguimiento">
        <input type="hidden" name="id" value={visit.id}/><input type="hidden" name="version" value={visit.updated_at}/>
        <label>Estado<select name="status" defaultValue={visit.status}>{Object.entries(labels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Observaciones internas<textarea name="adminNotes" defaultValue={visit.admin_notes ?? ""} rows={3} maxLength={3000}/></label>
      </RequestForm>
    </details>)}</>}
  </section>
}
