import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common"
import { randomUUID } from "node:crypto"
import { SupabaseService } from "../supabase/supabase.service"

type UploadedPhoto = { mimetype: string; size: number; originalname: string; buffer: Buffer }

@Injectable()
export class EventsService {
  constructor(private readonly supabase: SupabaseService) {}

  async listPublished() {
    const { data, error } = await this.supabase.db.from("events").select("*,event_images(*)")
      .eq("status", "published").eq("public_visibility", "public").order("event_date", { ascending: false })
    if (!error) return data ?? []
    // Keep the existing event archive available until the additive schema migration is applied.
    const legacy = await this.supabase.db.from("events").select("*,event_images(*)")
      .eq("status", "published").order("event_date", { ascending: false })
    if (legacy.error) throw legacy.error
    return (legacy.data ?? []).map((event) => ({ ...event, is_confirmed: false, public_visibility: "public" }))
  }
  async findPublished(slug: string) {
    const { data, error } = await this.supabase.db.from("events").select("*,event_images(*)")
      .eq("slug", slug).eq("status", "published").eq("public_visibility", "public").maybeSingle()
    if (error) throw error
    return data
  }
  async listAdmin() {
    const { data, error } = await this.supabase.db.from("events").select("*,event_images(*)")
      .order("created_at", { ascending: false }).order("id")
    if (error) throw error
    return data ?? []
  }
  async createDraft(input: any) {
    const title = typeof input.title === "string" ? input.title.trim() : ""
    const slug = typeof input.slug === "string" ? input.slug.trim() : ""
    if (!title || title.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) throw new BadRequestException("El título o slug del evento no son válidos.")
    this.details(input)
    const { data, error } = await this.supabase.db.from("events").insert({ ...this.details(input), title, slug, status: "draft" }).select("id").single()
    if (error) throw error
    return data
  }
  async update(id: string, input: any, role: string) {
    let query = this.supabase.db.from("events").update(this.details(input)).eq("id", id)
    if (role === "editor") query = query.eq("status", "draft")
    const { data, error } = await query.select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new NotFoundException("No se encontró un borrador editable.")
    return data
  }
  async changeStatus(id: string, status: string) {
    if (status !== "published" && status !== "hidden") throw new BadRequestException("Estado no válido.")
    const { data, error } = await this.supabase.db.rpc("change_event_status", { p_event_id: id, p_new_status: status })
    if (error) throw error
    return data
  }
  async setConfirmation(id: string, isConfirmed: boolean) {
    if (typeof isConfirmed !== "boolean") throw new BadRequestException("La confirmación del evento no es válida.")
    const { data, error } = await this.supabase.db.from("events").update({ is_confirmed: isConfirmed }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new NotFoundException("No se encontró el evento.")
    return { ok: true }
  }
  async photo(path: string) {
    const { data, error } = await this.supabase.db.storage.from("event-gallery").download(path)
    if (error) throw new NotFoundException("No se encontró la imagen.")
    return data
  }
  async imagePath(eventId: string, imageId: string) {
    const { data, error } = await this.supabase.db.from("event_images").select("storage_path")
      .eq("event_id", eventId).eq("id", imageId).maybeSingle()
    if (error) throw error
    return data?.storage_path ?? null
  }
  async publicImagePath(slug: string, imageId: string) {
    const { data, error } = await this.supabase.db.from("event_images").select("storage_path,events!inner(slug,status)")
      .eq("id", imageId).eq("events.slug", slug).eq("events.status", "published").maybeSingle()
    if (error) throw error
    return data?.storage_path ?? null
  }
  async upload(eventId: string, file: UploadedPhoto, altText: string, role: string) {
    if (!file || !file.mimetype.startsWith("image/")) throw new BadRequestException("Sube un archivo de imagen válido.")
    if (file.size > 12 * 1024 * 1024) throw new BadRequestException("La imagen no puede superar 12 MB.")
    const imageId = randomUUID()
    const extension = file.originalname.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg"
    const path = `${eventId}/${imageId}.${extension}`
    const { error } = await this.supabase.db.storage.from("event-gallery").upload(path, file.buffer, { contentType: file.mimetype, upsert: false })
    if (error) throw error
    const { data, error: rpcError } = await this.supabase.db.rpc("change_event_gallery", {
      p_event_id: eventId, p_role: role, p_operation: "add", p_image_id: imageId,
      p_alt_text: altText, p_storage_path: path, p_order: null,
    })
    if (rpcError) { await this.supabase.db.storage.from("event-gallery").remove([path]); throw rpcError }
    return { id: imageId, storage_path: data }
  }
  async uploadStorage(path: string, bytes: Buffer) {
    if (!/^([0-9a-f-]{36})\/([0-9a-f-]{36})\.webp$/i.test(path)) throw new BadRequestException("Ruta de imagen no válida.")
    const { error } = await this.supabase.db.storage.from("event-gallery").upload(path, bytes, { contentType: "image/webp", upsert: false })
    if (error) throw error
    return { ok: true }
  }
  async removeStorage(paths: string[]) {
    if (!Array.isArray(paths) || paths.length > 100 || paths.some((p) => typeof p !== "string" || !/^([0-9a-f-]{36})\/([0-9a-f-]{36})\.webp$/i.test(p)))
      throw new BadRequestException("Rutas de imagen no válidas.")
    if (!paths.length) return { ok: true }
    const { error } = await this.supabase.db.storage.from("event-gallery").remove(paths)
    if (error) throw error
    return { ok: true }
  }
  async changeGallery(eventId: string, role: string, change: any) {
    const allowed = ["add", "alt", "cover", "remove", "order"]
    if (!change || !allowed.includes(change.operation)) throw new BadRequestException("Operación de galería no válida.")
    if (change.operation === "order") {
      if (!Array.isArray(change.order) || change.order.length > 100 || change.order.some((id: unknown) => typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)))
        throw new BadRequestException("Orden de galería no válido.")
    } else if (typeof change.imageId !== "string" || !/^[0-9a-f-]{36}$/i.test(change.imageId)) {
      throw new BadRequestException("Imagen no válida.")
    }
    if (["add", "alt"].includes(change.operation) && (typeof change.altText !== "string" || !change.altText.trim() || change.altText.length > 300))
      throw new BadRequestException("El texto alternativo debe tener entre 1 y 300 caracteres.")
    if (change.operation === "add" && (typeof change.storagePath !== "string" || !/^([0-9a-f-]{36})\/([0-9a-f-]{36})\.webp$/i.test(change.storagePath)))
      throw new BadRequestException("Ruta de imagen no válida.")
    const { data, error } = await this.supabase.db.rpc("change_event_gallery", {
      p_event_id: eventId, p_role: role, p_operation: change.operation,
      p_image_id: change.imageId ?? null, p_alt_text: change.altText ?? null,
      p_storage_path: null, p_order: change.order ?? null,
    })
    if (error) throw error
    return { storagePath: data }
  }
  private details(input: any) {
    const title = typeof input.title === "string" ? input.title.trim() : ""
    const description = typeof input.description === "string" ? input.description.trim() : ""
    const location = typeof input.location === "string" ? input.location.trim() : ""
    if ((input.eventDate != null && input.eventDate !== "" && typeof input.eventDate !== "string") ||
      (input.startTime != null && input.startTime !== "" && typeof input.startTime !== "string") ||
      (input.endTime != null && input.endTime !== "" && typeof input.endTime !== "string"))
      throw new BadRequestException("La fecha y el horario deben ser texto con formato válido.")
    const eventDate = typeof input.eventDate === "string" && input.eventDate ? input.eventDate : null
    const startTime = typeof input.startTime === "string" && input.startTime ? input.startTime : null
    const endTime = typeof input.endTime === "string" && input.endTime ? input.endTime : null
    const parsedDate = eventDate ? new Date(`${eventDate}T00:00:00Z`) : null
    const validDate = !eventDate || (/^[1-9]\d{3}-\d{2}-\d{2}$/.test(eventDate) && Number.isFinite(parsedDate?.valueOf()) && parsedDate?.toISOString().slice(0, 10) === eventDate)
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
    if (!title || title.length > 160 || !description || description.length > 6000 || !location || location.length > 200 || !validDate ||
      (startTime && !timePattern.test(startTime)) || (endTime && !timePattern.test(endTime)) || (startTime && endTime && endTime <= startTime))
      throw new BadRequestException("Los detalles, fecha u horario del evento no son válidos.")
    const eventEndDate = typeof input.eventEndDate === "string" && input.eventEndDate ? input.eventEndDate : null
    const parsedEndDate = eventEndDate ? new Date(`${eventEndDate}T00:00:00Z`) : null
    const validEndDate = !eventEndDate || (/^[1-9]\d{3}-\d{2}-\d{2}$/.test(eventEndDate) && Number.isFinite(parsedEndDate?.valueOf()) && parsedEndDate?.toISOString().slice(0, 10) === eventEndDate)
    if (!validEndDate || (eventDate && eventEndDate && eventEndDate < eventDate)) throw new BadRequestException("La fecha de finalización no es válida.")
    return { title, description, location, event_date: eventDate, event_end_date: eventEndDate, start_time: startTime, end_time: endTime }
  }
}
