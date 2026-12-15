import Image from "next/image"
import Link from "next/link"
import { formatEventDate, formatEventHours } from "@/application/events/public-event-schedule"
import type { EventRecord } from "@/domain/entities/event"
import { publicEventPhotoUrl, publicEventUrl } from "@/lib/event-photo-url"

export function EventSchedule({ event }: { event: EventRecord }) {
  const hours = formatEventHours(event.startTime, event.endTime)
  return (
    <p className="event-schedule">
      {event.eventDate ? <time dateTime={event.eventDate}>{formatEventDate(event.eventDate)}</time> : "Fecha por anunciar"}
      {hours && <span> · {hours}</span>}
    </p>
  )
}

export function EventCard({ event }: { event: EventRecord }) {
  const cover = event.images.find((image) => image.isCover) ?? event.images[0]
  const coverSrc = cover?.storagePath.startsWith("/media/") ? cover.storagePath : cover ? publicEventPhotoUrl(event.slug, cover.id) : "/media/event-photo-pending.svg"
  return (
    <article className="event-card">
      <Image src={coverSrc} alt={cover?.altText ?? `Fotografías pendientes para ${event.title}`}
        width={1200} height={750} unoptimized />
      <div className="event-card-body">
        <EventSchedule event={event} />
        <h4><Link href={publicEventUrl(event.slug)}>{event.title}</Link></h4>
        <p className="muted event-card-description">{event.description}</p>
        <p className="event-card-location">{event.location}</p>
      </div>
    </article>
  )
}
