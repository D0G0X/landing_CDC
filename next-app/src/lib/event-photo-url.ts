export function publicEventPhotoUrl(slug: string, imageId: string): string {
  return "/eventos/" + encodeURIComponent(slug) + "/imagenes/" + imageId
}

export function adminEventPhotoUrl(eventId: string, imageId: string): string {
  return "/api/admin/eventos/" + eventId + "/imagenes/" + imageId
}
