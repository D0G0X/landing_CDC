import manifest from "./archive-event-photos.json"
import type { EventRecord } from "@/domain/entities/event"

type PhotoManifestEntry = { src: string; alt: string }
type EventManifestEntry = {
  title: string
  slug: string
  description: string
  date: string | null
  location: string
  photos: PhotoManifestEntry[]
}

export const archivePhotoEvents: EventRecord[] = (manifest as EventManifestEntry[]).map((event) => ({
  id: `local-${event.slug}`,
  title: event.title,
  slug: event.slug,
  description: event.description,
  eventDate: event.date,
  eventEndDate: null,
  isConfirmed: false,
  publicVisibility: "public",
  startTime: null,
  endTime: null,
  location: event.location,
  status: "published",
  images: event.photos.map((photo, index) => ({
    id: `local-${index + 1}`,
    eventId: `local-${event.slug}`,
    storagePath: photo.src,
    altText: photo.alt,
    isCover: index === 0,
    displayOrder: index,
    createdAt: "",
  })),
}))

export const archivePhotoEventSlugs = new Set(archivePhotoEvents.map((event) => event.slug))

/** Adds locally supplied archive photos without replacing any verified DB event details. */
export function mergeArchivePhotoEvents(events: EventRecord[]): EventRecord[] {
  const merged = new Map(events.map((event) => [event.slug, event]))
  for (const localEvent of archivePhotoEvents) {
    const existing = merged.get(localEvent.slug)
    if (!existing) {
      merged.set(localEvent.slug, localEvent)
      continue
    }
    const seenPaths = new Set(existing.images.map((image) => image.storagePath))
    merged.set(localEvent.slug, {
      ...existing,
      images: [...existing.images, ...localEvent.images.filter((image) => !seenPaths.has(image.storagePath))],
    })
  }
  return [...merged.values()]
}

export function findArchivePhotoEvent(slug: string): EventRecord | null {
  return archivePhotoEvents.find((event) => event.slug === slug) ?? null
}

export function mergeArchivePhotoEvent(event: EventRecord | null, slug: string): EventRecord | null {
  const localEvent = findArchivePhotoEvent(slug)
  if (!event) return localEvent
  if (!localEvent) return event
  const seenPaths = new Set(event.images.map((image) => image.storagePath))
  return { ...event, images: [...event.images, ...localEvent.images.filter((image) => !seenPaths.has(image.storagePath))] }
}
