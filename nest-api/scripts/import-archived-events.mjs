import { readFile } from "node:fs/promises"
import { resolve, dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createClient } from "@supabase/supabase-js"
import dotenv from "dotenv"

const scriptDir = dirname(fileURLToPath(import.meta.url))
const apiDir = resolve(scriptDir, "..")
const workspaceDir = resolve(apiDir, "..")
const appDir = join(workspaceDir, "next-app")
dotenv.config({ path: join(apiDir, ".env"), quiet: true })

const supabaseUrl = process.env.SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY
if (!supabaseUrl || !secretKey) throw new Error("Configura SUPABASE_URL y SUPABASE_SECRET_KEY en nest-api/.env")

const supabase = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
const manifest = JSON.parse(await readFile(join(appDir, "src/content/archive-event-photos.json"), "utf8"))
const eventRows = manifest.map((event) => ({
  title: event.title,
  slug: event.slug,
  description: event.description,
  event_date: event.date,
  location: event.location,
  status: "published",
  public_visibility: "public",
  is_confirmed: false,
}))

const { error: insertEventsError } = await supabase.from("events").upsert(eventRows, {
  onConflict: "slug",
  ignoreDuplicates: true,
})
if (insertEventsError) throw insertEventsError

const { data: events, error: eventsError } = await supabase.from("events")
  .select("id,slug").in("slug", manifest.map((event) => event.slug))
if (eventsError) throw eventsError
const idBySlug = new Map(events.map((event) => [event.slug, event.id]))

let uploadedPhotos = 0
for (const event of manifest) {
  const eventId = idBySlug.get(event.slug)
  if (!eventId) throw new Error(`No se encontró el evento ${event.slug}`)
  const imageRows = []

  for (let index = 0; index < event.photos.length; index += 1) {
    const photo = event.photos[index]
    const storagePath = `${event.slug}/${photo.src.split("/").at(-1)}`
    const filePath = join(appDir, "public", photo.src.replace(/^\//, ""))
    const body = await readFile(filePath)
    const { error: uploadError } = await supabase.storage.from("event-gallery").upload(storagePath, body, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    })
    if (uploadError) throw uploadError
    uploadedPhotos += 1
    imageRows.push({
      event_id: eventId,
      storage_path: storagePath,
      alt_text: photo.alt,
      is_cover: index === 0,
      display_order: index,
    })
  }

  const { error: imagesError } = await supabase.from("event_images").upsert(imageRows, {
    onConflict: "storage_path",
    ignoreDuplicates: true,
  })
  if (imagesError) throw imagesError
}

console.log(`Sincronizados ${manifest.length} eventos y ${uploadedPhotos} fotografías en Supabase.`)
