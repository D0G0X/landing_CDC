import "server-only"
import { allowedPhotoTypes } from "@/domain/entities/event-photo"
import { getEventPhotoStorage } from "@/infrastructure/container"

const noCache = { "Cache-Control": "private, no-store" }

export async function eventPhotoResponse(path: string | null): Promise<Response> {
  const photo = path ? await getEventPhotoStorage().download(path) : null
  if (!photo || !allowedPhotoTypes.includes(photo.type)) {
    return new Response(null, { status: 404, headers: noCache })
  }

  return new Response(photo, {
    headers: {
      ...noCache,
      "Content-Type": photo.type,
      "Content-Length": String(photo.size),
      "X-Content-Type-Options": "nosniff",
    },
  })
}
