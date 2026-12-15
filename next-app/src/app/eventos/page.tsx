import type { Metadata } from "next"
import { groupPublishedEvents } from "@/application/events/public-event-schedule"
import { listPublishedEvents } from "@/application/events/list-published-events"
import { getEventsRepository } from "@/infrastructure/container"
import { EventCard } from "./event-card"
import { PendingContent, PublicPage } from "../public-site"
import { archivePhotoEventSlugs, mergeArchivePhotoEvents } from "@/content/archive-event-photos"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Eventos | Centro de Convenciones del Pacífico", description: "Próximos eventos públicos y archivo histórico del Centro de Convenciones del Pacífico." }

export default async function EventsPage() {
  let schedule: ReturnType<typeof groupPublishedEvents> | null = null
  try { schedule = groupPublishedEvents(mergeArchivePhotoEvents(await listPublishedEvents(getEventsRepository()))) } catch {
    schedule = groupPublishedEvents(mergeArchivePhotoEvents([]))
  }
  const upcoming = schedule?.upcoming.filter((event) => Boolean(event.eventDate && event.isConfirmed)) ?? []
  const archive = [...(schedule?.archive ?? []), ...(schedule?.upcoming.filter((event) => !event.eventDate && archivePhotoEventSlugs.has(event.slug)) ?? [])]
  return <PublicPage eyebrow="Encuentros que dejan huella" title="Eventos." intro="Consulta los encuentros anunciados y explora el archivo de eventos realizados en el Centro.">
    {!schedule ? <PendingContent title="El calendario se está actualizando." detail="No pudimos consultar los eventos publicados en este momento." /> : <>
      <section className="public-section"><p className="eyebrow">Calendario público</p><h2>Próximos eventos confirmados</h2>{upcoming.length ? <div className="public-event-list">{upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div> : <p className="empty">No hay próximos eventos públicos confirmados para mostrar.</p>}</section>
      <section className="public-section"><p className="eyebrow">Archivo histórico</p><h2>Encuentros realizados</h2>{archive.length ? <div className="public-event-list">{archive.map((event) => <EventCard key={event.id} event={event} />)}</div> : <p className="empty">El archivo de eventos se irá incorporando cuando cada registro y sus imágenes estén autorizados.</p>}</section>
    </>}
  </PublicPage>
}
