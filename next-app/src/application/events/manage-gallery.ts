import type { AdminRole } from "@/domain/repositories/admin-users-repository"
import type { AdminEventImagesRepository, GalleryChange, GalleryRejection } from "@/domain/repositories/event-images-repository"
import type { FileStorageProvider } from "@/domain/repositories/file-storage-provider"
import { EventInputError } from "./manage-events"

const rejectionMessages: Record<GalleryRejection, string> = {
  event_not_editable: "El evento ya no está disponible para edición. Recarga la página.",
  gallery_order_changed: "La galería cambió. Recarga la página y vuelve a ordenar las fotos.",
  image_not_found: "La foto ya no está en la galería.",
  published_cover_required: "Elige otra portada antes de quitar esta foto.",
}

export function readAltText(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 300) {
    throw new EventInputError("Escribe un texto alternativo de 1 a 300 caracteres.")
  }
  return value.trim()
}

async function removeUnusedPhoto(storage: FileStorageProvider, path: string) {
  try {
    await storage.remove([path])
  } catch (error) {
    console.error("No se pudo limpiar un archivo de galería sin referencia", path, error)
  }
}

export async function updateGallery(
  repository: AdminEventImagesRepository, storage: FileStorageProvider,
  eventId: string, role: AdminRole, change: Exclude<GalleryChange, { operation: "add" }>,
) {
  const result = await repository.changeGallery(eventId, role, change)
  if ("rejection" in result) throw new EventInputError(rejectionMessages[result.rejection])
  if (change.operation === "remove" && result.storagePath) {
    await removeUnusedPhoto(storage, result.storagePath)
  }
}

export async function addGalleryPhoto(
  repository: AdminEventImagesRepository, storage: FileStorageProvider,
  eventId: string, role: AdminRole, photo: { imageId: string; altText: string; bytes: Uint8Array },
) {
  const storagePath = eventId + "/" + crypto.randomUUID() + ".webp"
  try {
    await storage.upload({ path: storagePath, bytes: photo.bytes, contentType: "image/webp" })
  } catch (error) {
    await removeUnusedPhoto(storage, storagePath)
    throw error
  }

  let result
  try {
    result = await repository.changeGallery(eventId, role, {
      operation: "add", imageId: photo.imageId, altText: photo.altText, storagePath,
    })
  } catch (error) {
    // The write may have committed before the connection failed. Avoid deleting a referenced photo.
    const savedPath = await repository.findImagePath(eventId, photo.imageId).catch(() => undefined)
    if (savedPath === storagePath) return
    if (savedPath) {
      await removeUnusedPhoto(storage, storagePath)
      return
    }
    console.error("No se pudo confirmar si el archivo de galería tiene referencia", storagePath)
    throw error
  }

  if ("rejection" in result) {
    await removeUnusedPhoto(storage, storagePath)
    throw new EventInputError(rejectionMessages[result.rejection])
  }
  if (result.storagePath !== storagePath) await removeUnusedPhoto(storage, storagePath)
}
