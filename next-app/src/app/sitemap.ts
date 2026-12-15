import type { MetadataRoute } from "next"
import { listPublishedEvents } from "@/application/events/list-published-events"
import { getEventsRepository } from "@/infrastructure/container"
import { mergeArchivePhotoEvents } from "@/content/archive-event-photos"

export const dynamic="force-dynamic"
const staticRoutes=["/","/conocenos","/espacios","/eventos","/servicios","/explora","/contacto","/cotizar"]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl=process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,"")
  if(!siteUrl) return []
  const routes:MetadataRoute.Sitemap=staticRoutes.map((path)=>({url:`${siteUrl}${path}`,lastModified:new Date()}))
  try {
    const events=mergeArchivePhotoEvents(await listPublishedEvents(getEventsRepository()))
    routes.push(...events.map((event)=>({url:`${siteUrl}/eventos/${encodeURIComponent(event.slug)}`,lastModified:new Date()})))
  } catch {
    routes.push(...mergeArchivePhotoEvents([]).map((event)=>({url:`${siteUrl}/eventos/${encodeURIComponent(event.slug)}`,lastModified:new Date()})))
  }
  try {
    const spaces=await fetch(`${process.env.NEST_API_URL??"http://localhost:4000/api"}/spaces`,{cache:"no-store"}).then(r=>r.ok?r.json():[])
    if(Array.isArray(spaces)) routes.push(...spaces.filter((space)=>typeof space?.slug==="string").map((space)=>({url:`${siteUrl}/espacios/${encodeURIComponent(space.slug)}`,lastModified:new Date()})))
  } catch { /* catálogo no disponible */ }
  return routes
}
