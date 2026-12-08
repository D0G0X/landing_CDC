import "server-only"
import type { AdminRole } from "@/domain/repositories/admin-users-repository"
import type { AdminEventsRepository, EventDetails } from "@/domain/repositories/admin-events-repository"
import type { EventImagesRepository } from "@/domain/repositories/event-images-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import type { EventImage, EventRecord, EventStatus } from "@/domain/entities/event"
import { createSupabaseAdminClient, createSupabaseServerClient } from "./client"

type EventImageRow = {
  id: string; event_id: string; storage_path: string; alt_text: string
  is_cover: boolean; display_order: number; created_at: string
}

type EventRow = {
  id: string; title: string; slug: string; description: string; event_date: string | null
  start_time: string | null; end_time: string | null; location: string; status: EventStatus
  event_images: EventImageRow[] | null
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

function toDetailsRow(event: EventDetails) {
  return {
    title: event.title, description: event.description, location: event.location,
    event_date: event.eventDate, start_time: event.startTime, end_time: event.endTime,
  }
}

export class SupabaseEventsRepository implements EventsRepository, EventImagesRepository, AdminEventsRepository {
  async listPublished(): Promise<EventRecord[]> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .order("event_date", { ascending: false })
    if (error) throw new Error("No se pudieron consultar los eventos: " + error.message)
    return (data as EventRow[]).map(mapEvent)
  }

  async findPublishedBySlug(slug: string): Promise<EventRecord | null> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .eq("slug", slug).maybeSingle()
    if (error) throw new Error("No se pudo consultar el evento: " + error.message)
    return data ? mapEvent(data as EventRow) : null
  }

  async listByEventId(eventId: string): Promise<EventImage[]> {
    const { data, error } = await createSupabaseServerClient()
      .from("events").select("*, event_images(*)").eq("status", "published")
      .eq("id", eventId).maybeSingle()
    if (error) throw new Error("No se pudo consultar la galería: " + error.message)
    return data ? mapEvent(data as EventRow).images : []
  }

  async listForAdministration(): Promise<EventRecord[]> {
    const { data, error } = await createSupabaseAdminClient()
      .from("events").select("*").order("created_at", { ascending: false }).order("id")
    if (error) throw new Error("No se pudo consultar el listado administrativo: " + error.message)
    return data.map((row) => mapEvent({ ...row, event_images: null } as EventRow))
  }

  async findForAdministration(id: string): Promise<EventRecord | null> {
    const { data, error } = await createSupabaseAdminClient()
      .from("events").select("*, event_images(*)").eq("id", id).maybeSingle()
    if (error) throw new Error("No se pudo consultar el evento administrativo: " + error.message)
    return data ? mapEvent(data as EventRow) : null
  }

  async createDraft(event: EventDetails & { slug: string }): Promise<string> {
    const { data, error } = await createSupabaseAdminClient()
      .from("events").insert({ ...toDetailsRow(event), slug: event.slug, status: "draft" })
      .select("id").single()
    if (error) throw new Error("No se pudo crear el borrador: " + error.message)
    return data.id as string
  }

  async updateDetails(id: string, event: EventDetails, role: AdminRole): Promise<boolean> {
    const update = createSupabaseAdminClient().from("events").update(toDetailsRow(event)).eq("id", id)
    if (role === "editor") update.eq("status", "draft")
    const { data, error } = await update.select("id").maybeSingle()
    if (error) throw new Error("No se pudo editar el evento: " + error.message)
    return data !== null
  }
}
