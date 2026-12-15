import { readdir, mkdir, writeFile, stat } from "node:fs/promises"
import { extname, join, resolve, relative, basename } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const scriptDirectory = fileURLToPath(new URL(".", import.meta.url))
const appDirectory = resolve(scriptDirectory, "..")
const workspaceDirectory = resolve(appDirectory, "..")
const sourceDirectory = resolve(process.argv[2] ?? join(workspaceDirectory, "RECURSOSEVENT"))
const outputDirectory = join(appDirectory, "public", "media", "events")
const manifestFile = join(appDirectory, "src", "content", "archive-event-photos.json")

const titleOverrides = new Map([
  ["I congreso internacional de educación emocional 2026", "I Congreso Internacional de Educación Emocional 2026"],
  ["III congreso internacional de pedagogía Runachay 2026", "III Congreso Internacional de Pedagogía Runachay 2026"],
  ["Sesión solemne por aniversario 41 de la ULEAM", "Sesión solemne por el aniversario 41 de la ULEAM"],
  ["XXVI juegos interprofesionales “Copa Marcos Zambrano”", "XXVI Juegos Interprofesionales “Copa Marcos Zambrano”"],
])
const metadataOverrides = new Map([
  ["II Cumbre Mundial Gastronómica 2026", { date: "2026-10-21", location: "Sede por confirmar" }],
])

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[“”"']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

await stat(sourceDirectory)
await mkdir(outputDirectory, { recursive: true })
const folders = (await readdir(sourceDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name, "es"))
const manifest = []

for (const folder of folders) {
  const title = titleOverrides.get(folder.name) ?? folder.name
  const metadata = metadataOverrides.get(folder.name)
  const slug = slugify(folder.name)
  const sourceFolder = join(sourceDirectory, folder.name)
  const destinationFolder = join(outputDirectory, slug)
  await mkdir(destinationFolder, { recursive: true })
  const files = (await readdir(sourceFolder, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && [".jpg", ".jpeg", ".png", ".webp"].includes(extname(entry.name).toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }))
  const photos = []

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index]
    const baseName = basename(file.name, extname(file.name))
    const outputName = /^\d{2}-/.test(baseName)
      ? `${slugify(baseName)}.webp`
      : `${String(index + 1).padStart(2, "0")}-${slugify(baseName)}.webp`
    const outputPath = join(destinationFolder, outputName)
    await sharp(join(sourceFolder, file.name)).rotate()
      .resize({ width: 1920, height: 1280, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: 4 }).toFile(outputPath)
    photos.push({ src: `/media/events/${slug}/${outputName}`, alt: `Fotografía ${index + 1} del evento ${title}` })
  }

  manifest.push({
    title,
    slug,
    description: `Galería fotográfica de ${title}.`,
    date: metadata?.date ?? null,
    location: metadata?.location ?? "Fecha y sede por confirmar",
    photos,
  })
}

await writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8")
console.log(`Importados ${manifest.length} eventos y ${manifest.reduce((count, event) => count + event.photos.length, 0)} fotos desde ${relative(workspaceDirectory, sourceDirectory)}.`)
