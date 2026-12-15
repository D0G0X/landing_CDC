import "server-only"
import type { AdminRole, AdminUser, AdminUsersRepository } from "@/domain/repositories/admin-users-repository"
import type { AdminEventsRepository, EventDetails, EventPublicationResult, PublicationStatus } from "@/domain/repositories/admin-events-repository"
import type { AdminEventImagesRepository, GalleryChange, GalleryResult } from "@/domain/repositories/event-images-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import type { EventImage, EventRecord } from "@/domain/entities/event"
import type { AdminQuotationsRepository, Quotation, QuotationInput, QuotationStatus, QuotationsRepository } from "@/domain/repositories/quotations-repository"
import type { ReviewRecord, ReviewStatus } from "@/domain/entities/review"
import type { ReviewInput, ReviewsRepository } from "@/domain/repositories/reviews-repository"
import type { FileStorageProvider, UploadImageInput } from "@/domain/repositories/file-storage-provider"
import { nestApi, nestJson } from "./nest-api-client"

type EventDto = { id: string; title: string; slug: string; description: string; event_date: string | null; event_end_date?: string | null; is_confirmed?: boolean; public_visibility?: "public" | "private"; start_time: string | null; end_time: string | null; location: string; status: EventRecord["status"]; event_images?: Array<{ id: string; event_id: string; storage_path: string; alt_text: string; is_cover: boolean; display_order: number; created_at: string }> | null }
function eventFromApi(row: EventDto): EventRecord {
  const images: EventImage[] = (row.event_images ?? []).map((image) => ({ id: image.id, eventId: image.event_id, storagePath: image.storage_path, altText: image.alt_text, isCover: image.is_cover, displayOrder: image.display_order, createdAt: image.created_at }))
  images.sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
  return { id: row.id, title: row.title, slug: row.slug, description: row.description, eventDate: row.event_date, eventEndDate: row.event_end_date ?? null, isConfirmed: row.is_confirmed ?? false, publicVisibility: row.public_visibility ?? "public", startTime: row.start_time, endTime: row.end_time, location: row.location, status: row.status, images }
}
const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })

export class NestEventsRepository implements EventsRepository, AdminEventsRepository, AdminEventImagesRepository {
  async listPublished() { return (await nestJson<EventDto[]>("events")).map(eventFromApi) }
  async findPublishedBySlug(slug: string) { const response = await nestApi(`events/slug/${encodeURIComponent(slug)}`); if (response.status === 400 || response.status === 404) return null; if (!response.ok) throw new Error("No se pudo consultar el evento."); return eventFromApi(await response.json()) }
  async findPublishedImagePath(slug: string, imageId: string) { return `public-url:${(process.env.NEST_API_URL ?? "http://localhost:4000/api").replace(/\/$/, "")}/events/${encodeURIComponent(slug)}/images/${encodeURIComponent(imageId)}` }
  async listForAdministration() { return (await nestJson<EventDto[]>("events/admin/list", {}, true)).map(eventFromApi) }
  async findForAdministration(id: string) { const event = (await this.listForAdministration()).find((item) => item.id === id); return event ?? null }
  async createDraft(event: EventDetails & { slug: string }) { return (await nestJson<{ id: string }>("events/admin", json("POST", { ...event, eventDate: event.eventDate, startTime: event.startTime, endTime: event.endTime }), true)).id }
  async updateDetails(id: string, event: EventDetails, _role: AdminRole) { await nestJson(`events/admin/${id}`, json("PUT", event), true); return true }
  async setConfirmation(id: string, confirmed: boolean) { await nestJson(`events/admin/${id}/confirmation`, json("PUT", { isConfirmed: confirmed }), true) }
  async changeStatus(id: string, status: PublicationStatus): Promise<EventPublicationResult> { return nestJson(`events/admin/${id}/publication`, json("POST", { status }), true) }
  async findImagePath(eventId: string, imageId: string) { const records = await this.listForAdministration(); return records.find((event) => event.id === eventId)?.images.find((image) => image.id === imageId)?.storagePath ?? null }
  async changeGallery(eventId: string, _role: AdminRole, change: GalleryChange): Promise<GalleryResult> {
    if (change.operation === "add") {
      const result = await nestJson<{ storagePath: string }>(`events/admin/${eventId}/gallery`, json("POST", change), true)
      return result
    }
    return nestJson(`events/admin/${eventId}/gallery`, json("POST", change), true)
  }
}

export class NestQuotationsRepository implements AdminQuotationsRepository {
  create(input: QuotationInput) { return nestJson<{ id: string; trackingReference: string }>("quotations", json("POST", input)) }
  list(page: number, limit: number, status?: QuotationStatus) { const query = new URLSearchParams({ page: String(page), limit: String(limit), ...(status ? { status } : {}) }); return nestJson<{ items: Quotation[]; total: number }>(`quotations/admin?${query}`, {}, true) }
  async update(id: string, version: string, status: QuotationStatus, notes: string) { await nestJson(`quotations/admin/${id}`, json("PUT", { version, status, notes }), true); return true }
}

export class NestReviewsRepository implements ReviewsRepository {
  create(input: ReviewInput) { return nestJson<{ id: string }>("reviews", json("POST", input)) }
  async listByStatus(status: ReviewStatus) {
    const rows = await nestJson<Array<{ id: string; full_name: string; rating: number; comment: string; status: ReviewStatus; verification_status: "unverified" | "verified"; verification_note?: string | null; created_at: string; moderated_at: string | null }>>(`reviews/admin?status=${status}`, {}, true)
    return rows.map((row): ReviewRecord => ({ id: row.id, fullName: row.full_name, rating: row.rating, comment: row.comment, status: row.status, verificationStatus: row.verification_status, verificationNote: row.verification_note, createdAt: row.created_at, moderatedAt: row.moderated_at }))
  }
  async moderate(id: string, status: Exclude<ReviewStatus, "pending">) { await nestJson(`reviews/admin/${id}`, json("PUT", { status }), true) }
  async verify(id: string, note: string) { await nestJson(`reviews/admin/${id}`, json("PUT", { verificationStatus: "verified", verificationNote: note }), true) }
}

export class NestAdminUsersRepository implements AdminUsersRepository {
  async findActiveByClerkUserId(_clerkUserId: string): Promise<AdminUser | null> {
    try { return await nestJson<AdminUser>("admin/me", {}, true) } catch { return null }
  }
}

export class NestStorageProvider implements FileStorageProvider {
  async upload(input: UploadImageInput) {
    const copy = new Uint8Array(input.bytes.byteLength)
    copy.set(input.bytes)
    const form = new FormData(); form.set("path", input.path); form.set("file", new Blob([copy.buffer], { type: input.contentType }), "image.webp")
    const response = await nestApi("events/admin/storage", { method: "POST", body: form }, true)
    if (!response.ok) throw new Error("No se pudo subir la imagen a Nest API.")
  }
  async remove(paths: string[]) { await nestJson("events/admin/storage/remove", json("POST", { paths }), true) }
  async download(path: string) {
    const isPublic = path.startsWith("public-url:")
    const url = isPublic ? path.slice("public-url:".length) : `events/admin/storage/download?path=${encodeURIComponent(path)}`
    const response = await nestApi(url, {}, !isPublic)
    if (response.status === 404) return null
    if (!response.ok) throw new Error("No se pudo descargar la imagen desde Nest API.")
    return response.blob()
  }
}
