import { addGalleryPhoto, readAltText } from "@/application/events/manage-gallery"
import { canEditEvent, EventInputError } from "@/application/events/manage-events"
import { maxPhotoBytes } from "@/domain/entities/event-photo"
import { getAdminEventImagesRepository, getAdminEventsRepository, getEventPhotoStorage } from "@/infrastructure/container"
import { encodeEventPhoto } from "@/infrastructure/storage/encode-event-photo"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"

export const runtime = "nodejs"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAdminAction()
    // This header keeps ordinary cross-origin forms from invoking the upload.
    if (request.headers.get("X-Event-Upload") !== "1") return new Response(null, { status: 403 })

    const { id } = await params
    const event = isUuid(id) ? await getAdminEventsRepository().findForAdministration(id) : null
    if (!event || !canEditEvent(user.role, event.status)) {
      return Response.json({ error: "El evento ya no está disponible para edición." }, { status: 403 })
    }

    if (Number(request.headers.get("Content-Length")) > maxPhotoBytes + 64 * 1024) {
      return Response.json({ error: "La imagen supera el máximo de 4 MiB." }, { status: 413 })
    }

    const input = await request.formData().catch(() => null)
    const imageId = input?.get("imageId")
    const file = input?.get("photo")
    if (typeof imageId !== "string" || !isUuid(imageId) || !(file instanceof File)) {
      throw new EventInputError("Selecciona una imagen válida para subir.")
    }

    const altText = readAltText(input?.get("altText"))
    const bytes = await encodeEventPhoto(file)
    await addGalleryPhoto(getAdminEventImagesRepository(), getEventPhotoStorage(), id, user.role, {
      imageId, altText, bytes,
    })
    return Response.json({ ok: true })
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return Response.json({ error: error.message }, { status: error.statusCode })
    }
    if (error instanceof EventInputError) {
      return Response.json({ error: error.message }, { status: 400 })
    }
    console.error("Error al subir una imagen de evento", error)
    return Response.json({ error: "No se pudo subir la foto. Inténtalo de nuevo." }, { status: 500 })
  }
}
