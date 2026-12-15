import type { Metadata } from "next"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { PendingContent, PublicPage } from "../public-site"

type Space = { id: string; name: string; slug: string; summary: string; coverStoragePath?: string | null; capacities?: Array<{ setupType: string; capacity: number }> }
export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Espacios | Centro de Convenciones del Pacífico", description: "Explora los espacios del Centro de Convenciones del Pacífico en Manta." }

export default async function SpacesPage() {
  let spaces: Space[] = []
  let unavailable = false
  try { spaces = await nestJson<Space[]>("spaces") } catch { unavailable = true }
  return <PublicPage eyebrow="El lugar para tu encuentro" title="Espacios." intro="Conoce las áreas del Centro de Convenciones del Pacífico y consulta qué opciones pueden acompañar tu evento.">
    {unavailable ? <PendingContent title="Estamos preparando este catálogo." detail="La información de espacios se mostrará cuando el servicio de contenidos esté disponible." /> : spaces.length === 0 ? <PendingContent title="Fichas en preparación." detail="Publicaremos nombres, fotografías, montajes y capacidades únicamente cuando esos datos estén confirmados por el equipo del Centro." /> : <div className="public-content-grid">{spaces.map((space) => <article key={space.id} className="public-content-card"><p className="eyebrow">Espacio CCP</p><h2>{space.name}</h2><p>{space.summary}</p><a href={`/espacios/${space.slug}`}>Explorar espacio ↗</a></article>)}</div>}
    <p className="public-note public-section">Las capacidades y configuraciones se publican solo cuando han sido verificadas.</p>
  </PublicPage>
}
