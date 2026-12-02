import "server-only"
import type { EventImagesRepository } from "@/domain/repositories/event-images-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import type { EventImage, EventRecord } from "@/domain/entities/event"
import { createSupabaseServerClient } from "./client"

type EventRow = {
  id: string; title: string; slug: string; description: string; event_date: string | null
  start_time: string | null; end_time: string | null; location: string; status: "draft" | "published" | "hidden"
  event_images: Array<{ id: string; event_id: string; storage_path: string; alt_text: string; is_cover: boolean; display_order: number; created_at: string }> | null
}

function mapEvent(row: EventRow): EventRecord {
  const images: EventImage[] = (row.event_images ?? []).map((image) => ({
    id: image.id, eventId: image.event_id, storagePath: image.storage_path,
    altText: image.alt_text, isCover: image.is_cover, displayOrder: image.display_order,
    createdAt: image.created_at,
  }))
  return {
    id: row.id, title: row.title, slug: row.slug, description: row.description,
    eventDate: row.event_date, startTime: row.start_time, endTime: row.end_time,
    location: row.location, status: row.status, images,
  }
}

export class SupabaseEventsRepository implements EventsRepository, EventImagesRepository {
  async listPublished(): Promise<EventRecord[]> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .order("event_date", { ascending: false })
    if (error) throw new Error(`No se pudieron consultar los eventos: ${error.message}`)
    return (data as EventRow[]).map(mapEvent)
  }

  async findPublishedBySlug(slug: string): Promise<EventRecord | null> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .eq("slug", slug).maybeSingle()
    if (error) throw new Error(`No se pudo consultar el evento: ${error.message}`)
    return data ? mapEvent(data as EventRow) : null
  }

  async listByEventId(eventId: string): Promise<EventImage[]> {
    const event = await this.findPublishedById(eventId)
    return event?.images ?? []
  }

  private async findPublishedById(id: string): Promise<EventRecord | null> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .eq("id", id).maybeSingle()
    if (error) throw new Error(`No se pudo consultar la galería: ${error.message}`)
    return data ? mapEvent(data as EventRow) : null
  }
}
