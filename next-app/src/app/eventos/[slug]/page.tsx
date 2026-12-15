import Link from "next/link"
import { notFound } from "next/navigation"
import { getEventsRepository } from "@/infrastructure/container"
import { EventSchedule } from "../event-card"
import { EventGallery } from "./event-gallery"

export const dynamic = "force-dynamic"

export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEventsRepository().findPublishedBySlug(slug)
  if (!event) notFound()

  return (
    <main className="shell public-event-detail">
      <header className="site-header"><Link className="brand" href="/">Centro de Convenciones · ULEAM</Link></header>
      <section className="public-event-intro">
        <Link href="/#eventos">← Eventos</Link>
        <h1>{event.title}</h1>
        <EventSchedule event={event} />
        <p>{event.location}</p>
        <p className="muted public-event-description">{event.description}</p>
      </section>
      {event.images.length > 0 && (
        <EventGallery slug={event.slug} photos={event.images.map(({ id, altText }) => ({ id, altText }))} />
      )}
    </main>
  )
}
