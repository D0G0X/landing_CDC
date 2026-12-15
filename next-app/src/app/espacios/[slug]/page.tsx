import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { PendingContent, PublicPage } from "../../public-site"
import Image from "next/image"

type Space = { id: string; name: string; slug: string; description: string; images?: Array<{ id: string; altText: string }>; capacities?: Array<{ setupType: string; capacity: number }> }
export const dynamic = "force-dynamic"
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; return { title: `${slug} | Espacios CCP` } }

export default async function SpaceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let space: Space | null
  try { space = await nestJson<Space>(`spaces/slug/${encodeURIComponent(slug)}`) } catch { space = null }
  if (!space) notFound()
  const verifiedCapacities = space.capacities?.filter((item) => item.capacity > 0) ?? []
  return <PublicPage eyebrow="Espacios CCP" title={space.name} intro="Información del espacio publicada por el Centro de Convenciones del Pacífico.">
    <p className="public-note">{space.description}</p>
    {space.images?.length ? <section className="public-content-grid public-section">{space.images.map((image) => <figure className="public-content-card" key={image.id}><Image className="public-photo" src={`/espacios/${encodeURIComponent(slug)}/imagenes/${image.id}`} alt={image.altText} width={1200} height={800} sizes="(max-width: 900px) 100vw, 50vw" unoptimized /></figure>)}</section> : <PendingContent title="Galería en preparación." detail="La galería de este espacio se publicará cuando el equipo autorice las imágenes." />}
    {verifiedCapacities.length > 0 && <section className="public-section"><h2>Capacidad verificada</h2><div className="public-content-grid">{verifiedCapacities.map((item) => <p key={item.setupType}>{item.setupType}: {item.capacity}</p>)}</div></section>}
    <section className="public-content-card public-section"><h2>Consulta disponibilidad</h2><p>La solicitud está sujeta a revisión y confirmación del equipo del Centro.</p><Link href={`/cotizar?espacio=${encodeURIComponent(space.slug)}`} className="header-cta">Solicitar cotización ↗</Link></section>
  </PublicPage>
}
