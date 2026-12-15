"use server"

import { readAltText, updateGallery } from "@/application/events/manage-gallery"
import { EventInputError } from "@/application/events/manage-events"
import type { GalleryChange } from "@/domain/repositories/event-images-repository"
import { getAdminEventImagesRepository, getEventPhotoStorage } from "@/infrastructure/container"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"

type EditorChange = Exclude<GalleryChange, { operation: "add" }>

function validateChange(change: EditorChange): EditorChange {
  if (change?.operation === "order" && Array.isArray(change.order) &&
      change.order.every((id) => typeof id === "string" && isUuid(id))) {
    return { operation: "order", order: change.order }
  }

  if (change && typeof change === "object" && "imageId" in change && typeof change.imageId === "string" && isUuid(change.imageId)) {
    switch (change.operation) {
      case "alt": return { operation: "alt", imageId: change.imageId, altText: readAltText(change.altText) }
      case "cover":
      case "remove": return { operation: change.operation, imageId: change.imageId }
    }
  }
  throw new EventInputError("La operación de galería no es válida.")
}

export async function changeEventGallery(eventId: string, change: EditorChange) {
  try {
    const user = await requireAdminAction()
    if (!isUuid(eventId)) throw new EventInputError("El evento solicitado no es válido.")
    await updateGallery(getAdminEventImagesRepository(), getEventPhotoStorage(), eventId, user.role, validateChange(change))
    return { ok: true }
  } catch (error) {
    if (error instanceof EventInputError || error instanceof AdminAuthorizationError) {
      return { error: error.message }
    }
    console.error("Error al actualizar la galería", error)
    return { error: "No se pudo guardar la galería. Inténtalo de nuevo." }
  }
}
