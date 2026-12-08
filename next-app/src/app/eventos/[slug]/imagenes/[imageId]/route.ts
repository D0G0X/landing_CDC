import { getEventsRepository } from "@/infrastructure/container"
import { eventPhotoResponse } from "@/lib/event-photo-response"
import { isUuid } from "@/lib/uuid"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; imageId: string }> }) {
  const { slug, imageId } = await params
  const path = isUuid(imageId) ? await getEventsRepository().findPublishedImagePath(slug, imageId) : null
  return eventPhotoResponse(path)
}
