import Link from "next/link"
import { notFound } from "next/navigation"
import { getEventsRepository } from "@/infrastructure/container"
import { EventSchedule } from "../event-card"
import { EventGallery } from "./event-gallery"
import { PublicSiteFooter, PublicSiteHeader } from "../../public-site"
import type { Metadata } from "next"
import { mergeArchivePhotoEvent } from "@/content/archive-event-photos"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const event = mergeArchivePhotoEvent(await getEventsRepository().findPublishedBySlug(slug).catch(() => null), slug)
  return event ? { title: `${event.title} | Eventos CCP`, description: event.description.slice(0, 160) } : { title: "Evento | CCP" }
}

export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = mergeArchivePhotoEvent(await getEventsRepository().findPublishedBySlug(slug).catch(() => null), slug)
  if (!event) notFound()

  return (
    <div className="public-page"><PublicSiteHeader/><main className="shell public-event-detail">
      <section className="public-event-intro">
        <Link href="/#eventos">← Eventos</Link>
        <h1>{event.title}</h1>
        <EventSchedule event={event} />
        <p>{event.location}</p>
        <p className="muted public-event-description">{event.description}</p>
      </section>
      {event.images.length > 0
        ? <EventGallery slug={event.slug} photos={event.images.map(({ id, altText, storagePath }) => ({ id, altText, storagePath }))} />
        : <p className="empty">Este evento aún no tiene fotografías incorporadas.</p>}
    </main><PublicSiteFooter/></div>
  )
}
