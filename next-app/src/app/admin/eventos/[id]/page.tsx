import Link from "next/link"
import { notFound } from "next/navigation"
import { canEditEvent, eventStatusLabels } from "@/application/events/manage-events"
import { getAdminEventsRepository } from "@/infrastructure/container"
import { requireAdminPage } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"
import { EventForm } from "../event-form"
import { EventGalleryEditor } from "../event-gallery-editor"
import { EventPublication } from "../event-publication"

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdminPage()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const event = await getAdminEventsRepository().findForAdministration(id)
  if (!event) notFound()

  const editable = canEditEvent(user.role, event.status)
  return (
    <section className="admin-hero event-admin-section">
      <Link href="/admin/eventos">← Eventos y galería</Link>
      <div className="event-admin-heading">
        <h1 className="admin-heading">{event.title}</h1>
        <span className="event-status">{eventStatusLabels[event.status]}</span>
      </div>
      {!editable && <p className="muted">Con tu rol puedes editar eventos en borrador.</p>}
      <EventForm event={event} editable={editable} />
      <EventGalleryEditor
        eventId={event.id} editable={editable} published={event.status === "published"}
        images={event.images.map(({ id, altText, isCover }) => ({ id, altText, isCover }))}
      />
      {user.role === "admin" && (
        <EventPublication eventId={event.id} status={event.status} hasCover={event.images.some((photo) => photo.isCover)} confirmed={event.isConfirmed} eventDate={event.eventDate} />
      )}
    </section>
  )
}
