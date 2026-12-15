import fs from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const root = path.resolve(process.argv[2] ?? "src/landing/assets")
const output = path.resolve(process.argv[3] ?? "public/images/optimized")
const profile = process.argv[4] ?? "gallery"
const profiles = {
  hero: { width: 1920, quality: 85 },
  spaces: { width: 1400, quality: 80 },
  gallery: { width: 1200, quality: 80 },
  thumbnail: { width: 600, quality: 75 },
}
if (!profiles[profile]) throw new Error(`Perfil inválido: ${profile}. Usa ${Object.keys(profiles).join(", ")}.`)

await fs.mkdir(output, { recursive: true })
const entries = await fs.readdir(root, { withFileTypes: true })
const inputs = entries.filter((entry) => entry.isFile() && /\.(jpe?g)$/i.test(entry.name))
const report = []

for (const file of inputs) {
  const source = path.join(root, file.name)
  const target = path.join(output, `${path.parse(file.name).name}.webp`)
  const sourceStat = await fs.stat(source)
  try {
    const targetStat = await fs.stat(target)
    if (targetStat.mtimeMs >= sourceStat.mtimeMs) {
      report.push({ file: file.name, skipped: true })
      continue
    }
  } catch { /* output is new */ }

  const result = await sharp(source)
    .resize({ width: profiles[profile].width, withoutEnlargement: true })
    .webp({ quality: profiles[profile].quality })
    .toFile(target)
  const reductionPercent = Math.max(0, (1 - result.size / sourceStat.size) * 100)
  report.push({ file: file.name, originalBytes: sourceStat.size, webpBytes: result.size, reductionPercent: Number(reductionPercent.toFixed(1)) })
}

const reportPath = path.join(output, "conversion-report.json")
await fs.writeFile(reportPath, `${JSON.stringify({ profile, createdAt: new Date().toISOString(), items: report }, null, 2)}\n`)
console.table(report)
console.log(`Reporte: ${reportPath}`)
