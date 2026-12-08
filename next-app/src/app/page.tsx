import Image from "next/image"
import Link from "next/link"
import { listPublishedEvents } from "@/application/events/list-published-events"
import { getEventsRepository } from "@/infrastructure/container"
import { publicEventPhotoUrl } from "@/lib/event-photo-url"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  let events = null
  let eventLoadFailed = false
  try {
    events = await listPublishedEvents(getEventsRepository())
  } catch {
    eventLoadFailed = true
  }

  return (
    <main className="shell">
      <header className="site-header">
        <Link className="brand" href="/">Centro de Convenciones · ULEAM</Link>
        <nav className="site-nav" aria-label="Navegación principal">
          <Link href="#eventos">Eventos</Link><Link href="#espacios">Espacios</Link>
          <Link href="#cotizar">Cotizar</Link><Link href="/admin">Administración</Link>
        </nav>
      </header>
      <section className="hero">
        <p className="eyebrow">Manta, Ecuador · ULEAM</p>
        <h1>El escenario de tus ideas.</h1>
        <p className="lead">Un lugar para reunir personas, compartir ideas y hacer posibles nuevos encuentros.</p>
        <div className="action-row">
          <Link className="btn" href="/admin">Acceso administrativo</Link>
          <Link className="btn btn-secondary" href="#cotizar">Cuéntanos qué imaginas →</Link>
        </div>
      </section>
      <section id="espacios" className="section">
        <p className="eyebrow">Un lugar para encontrarnos</p><h2>Un espacio, muchas posibilidades.</h2>
        <p className="muted">La experiencia visual actual de Vite se conservará mientras se migra módulo por módulo a esta aplicación.</p>
      </section>
      <section id="eventos" className="section">
        <p className="eyebrow">Archivo de encuentros</p><h2>Eventos</h2>
        {eventLoadFailed ? <p className="empty">No se pudieron cargar los eventos. Revisa la conexión y las políticas RLS de Supabase.</p> :
          events?.length ? <div className="event-grid">{events.map((event) => {
            const cover = event.images.find((image) => image.isCover) ?? event.images[0]
            const coverUrl = cover ? publicEventPhotoUrl(event.slug, cover.id) : null
            return <article className="event-card" key={event.id}>
              {cover && coverUrl && <Image src={coverUrl} alt={cover.altText} width={1200} height={750} unoptimized />}
              <p className="eyebrow">{event.eventDate ?? "Fecha por anunciar"}</p><h3>{event.title}</h3>
              <p className="muted">{event.description}</p><p className="muted">{event.location}</p>
            </article>
          })}</div> : <p className="empty">Todavía no hay eventos publicados. Los eventos de estado “published” aparecerán aquí.</p>}
      </section>
      <section id="cotizar" className="section">
        <p className="eyebrow">El siguiente encuentro</p><h2>Cuéntanos tu idea.</h2>
        <p className="muted">El formulario de cotización se implementará como un módulo independiente y guardará las solicitudes para el equipo.</p>
      </section>
      <footer>© {new Date().getFullYear()} Centro de Convenciones ULEAM · Manta, Manabí</footer>
    </main>
  )
}
