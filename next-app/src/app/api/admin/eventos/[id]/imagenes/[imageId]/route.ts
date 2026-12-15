import { getAdminEventImagesRepository } from "@/infrastructure/container"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { eventPhotoResponse } from "@/lib/event-photo-response"
import { isUuid } from "@/lib/uuid"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; imageId: string }> }) {
  try {
    await requireAdminAction()
  } catch (error) {
    if (!(error instanceof AdminAuthorizationError)) throw error
    return new Response(null, { status: error.statusCode, headers: { "Cache-Control": "private, no-store" } })
  }

  const { id, imageId } = await params
  const path = isUuid(id) && isUuid(imageId) ? await getAdminEventImagesRepository().findImagePath(id, imageId) : null
  return eventPhotoResponse(path)
}
