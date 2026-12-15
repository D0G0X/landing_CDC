import "server-only"
import type { AdminRole } from "@/domain/repositories/admin-users-repository"
import type {
  AdminEventsRepository, EventDetails, EventPublicationResult, PublicationStatus,
} from "@/domain/repositories/admin-events-repository"
import type {
  AdminEventImagesRepository, EventImagesRepository, GalleryChange, GalleryRejection, GalleryResult,
} from "@/domain/repositories/event-images-repository"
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
  images.sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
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

export class SupabaseEventsRepository implements
  EventsRepository, EventImagesRepository, AdminEventsRepository, AdminEventImagesRepository {
  async findPublishedImagePath(slug: string, imageId: string): Promise<string | null> {
    const { data, error } = await createSupabaseServerClient().from("event_images")
      .select("storage_path, events!inner(slug,status)")
      .eq("id", imageId).eq("events.slug", slug).eq("events.status", "published").maybeSingle()
    if (error) throw new Error("No se pudo consultar la imagen pública: " + error.message)
    return data?.storage_path ?? null
  }

  async findImagePath(eventId: string, imageId: string): Promise<string | null> {
    const { data, error } = await createSupabaseAdminClient().from("event_images")
      .select("storage_path").eq("event_id", eventId).eq("id", imageId).maybeSingle()
    if (error) throw new Error("No se pudo consultar la imagen administrativa: " + error.message)
    return data?.storage_path ?? null
  }

  async changeGallery(eventId: string, role: AdminRole, change: GalleryChange): Promise<GalleryResult> {
    const { data, error } = await createSupabaseAdminClient().rpc("change_event_gallery", {
      p_event_id: eventId,
      p_role: role,
      p_operation: change.operation,
      p_image_id: "imageId" in change ? change.imageId : null,
      p_alt_text: "altText" in change ? change.altText : null,
      p_storage_path: "storagePath" in change ? change.storagePath : null,
      p_order: "order" in change ? change.order : null,
    })
    if (!error) return { storagePath: data }
    const rejections: GalleryRejection[] = [
      "event_not_editable", "gallery_order_changed", "image_not_found", "published_cover_required",
    ]
    const rejection = rejections.find((value) => value === error.message)
    if (rejection) return { rejection }
    throw new Error("No se pudo actualizar la galería: " + error.message)
  }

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

  async changeStatus(id: string, status: PublicationStatus): Promise<EventPublicationResult> {
    const { data, error } = await createSupabaseAdminClient().rpc("change_event_status", {
      p_event_id: id, p_new_status: status,
    })
    if (error) throw new Error("No se pudo cambiar la publicación: " + error.message)
    return data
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
