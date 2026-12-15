import type { EventImage } from "../entities/event"
import type { AdminRole } from "./admin-users-repository"

export interface EventImagesRepository {
  listByEventId(eventId: string): Promise<EventImage[]>
}

export type GalleryChange =
  | { operation: "add"; imageId: string; storagePath: string; altText: string }
  | { operation: "alt"; imageId: string; altText: string }
  | { operation: "cover" | "remove"; imageId: string }
  | { operation: "order"; order: string[] }

export type GalleryRejection =
  | "event_not_editable"
  | "gallery_order_changed"
  | "image_not_found"
  | "published_cover_required"

export type GalleryResult = { storagePath: string | null } | { rejection: GalleryRejection }

export interface AdminEventImagesRepository {
  findImagePath(eventId: string, imageId: string): Promise<string | null>
  changeGallery(eventId: string, role: AdminRole, change: GalleryChange): Promise<GalleryResult>
}
