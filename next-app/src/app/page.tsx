import type { Metadata } from "next"
import { groupPublishedEvents, formatEventDate } from "@/application/events/public-event-schedule"
import type { EventRecord } from "@/domain/entities/event"
import { listPublishedEvents } from "@/application/events/list-published-events"
import { getEventsRepository } from "@/infrastructure/container"
import { LandingClient } from "./landing-client"
import type { LandingEvent } from "../../../src/App"
import { archivePhotoEventSlugs, mergeArchivePhotoEvents } from "@/content/archive-event-photos"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Centro de Convenciones del Pacífico | ULEAM",
  description: "Un espacio institucional en Manta para encuentros, ideas y eventos.",
  openGraph: {
    title: "Centro de Convenciones del Pacífico | ULEAM",
    description: "Un espacio institucional en Manta para encuentros, ideas y eventos.",
    type: "website",
  },
}

function mapEvent(event: EventRecord, category: string): LandingEvent | null {
  const cover = event.images.find((image) => image.isCover) ?? event.images[0]
  const gallery = event.images.map((image) => ({
    src: image.storagePath.startsWith("/media/") ? image.storagePath : `/eventos/${encodeURIComponent(event.slug)}/imagenes/${image.id}`,
    alt: image.altText,
    caption: image.altText,
  }))
  return {
    id: event.id,
    category,
    title: event.title,
    description: event.description,
    date: event.eventDate ? formatEventDate(event.eventDate) : "Fecha por anunciar",
    location: event.location,
    cover: cover ? (cover.storagePath.startsWith("/media/") ? cover.storagePath : `/eventos/${encodeURIComponent(event.slug)}/imagenes/${cover.id}`) : "/media/event-photo-pending.svg",
    coverAlt: cover?.altText ?? `Fotografías pendientes para ${event.title}`,
    gallery,
  }
}

export default async function HomePage() {
  let upcomingEvents: LandingEvent[] = []
  let eventArchive: LandingEvent[] = []
  try {
    const groups = groupPublishedEvents(mergeArchivePhotoEvents(await listPublishedEvents(getEventsRepository())))
    upcomingEvents = groups.upcoming.filter((event) => event.eventDate !== null && event.isConfirmed)
      .map((event) => mapEvent(event, "Próximo evento")).filter((event): event is LandingEvent => event !== null)
    const archive = [...groups.archive, ...groups.upcoming.filter((event) => !event.eventDate && archivePhotoEventSlugs.has(event.slug))]
    eventArchive = archive.map((event) => mapEvent(event, "Archivo fotográfico")).filter((event): event is LandingEvent => event !== null)
  } catch (error) {
    console.error("No se pudo cargar el archivo público de eventos", error)
    eventArchive = mergeArchivePhotoEvents([]).map((event) => mapEvent(event, "Archivo fotográfico")).filter((event): event is LandingEvent => event !== null)
  }

  return <LandingClient upcomingEvents={upcomingEvents} eventArchive={eventArchive} />
}
