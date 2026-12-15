import Link from "next/link"
import { eventStatusLabels } from "@/application/events/manage-events"
import type { EventRecord } from "@/domain/entities/event"
import { getAdminEventsRepository } from "@/infrastructure/container"
import { requireAdminPage } from "@/lib/admin-guard"

export default async function AdminEventsPage() {
  await requireAdminPage()
  let events: EventRecord[] | undefined
  try {
    events = await getAdminEventsRepository().listForAdministration()
  } catch (error) {
    console.error("Error al listar los eventos", error)
  }

  return (
    <section className="admin-hero event-admin-section">
      <div className="event-admin-heading">
        <h1 className="admin-heading">Eventos y galería</h1>
        <Link className="btn" href="/admin/eventos/nuevo">Nuevo evento</Link>
      </div>
      {!events ? <p className="empty" role="alert">No se pudo cargar el listado. Recarga la página.</p> :
        events.length === 0 ? <p className="empty">Todavía no hay eventos.</p> : (
          <ul className="event-admin-list">
            {events.map((event) => (
              <li key={event.id}>
                <div>
                  <Link href={"/admin/eventos/" + event.id}>{event.title}</Link>
                  <p className="muted">{event.eventDate ?? "Fecha por anunciar"} · {event.location}</p>
                </div>
                <span className="event-status">{eventStatusLabels[event.status]}</span>
              </li>
            ))}
          </ul>
        )}
    </section>
  )
}
