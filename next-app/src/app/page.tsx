import Link from "next/link"
import { listPublishedEvents } from "@/application/events/list-published-events"
import { groupPublishedEvents } from "@/application/events/public-event-schedule"
import { getEventsRepository } from "@/infrastructure/container"
import { EventCard } from "./eventos/event-card"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  let groups: ReturnType<typeof groupPublishedEvents> | undefined
  try {
    groups = groupPublishedEvents(await listPublishedEvents(getEventsRepository()))
  } catch (error) {
    console.error("No se pudo cargar la página de eventos publicados", error)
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
      <section id="eventos" className="section event-public-section" aria-labelledby="public-events-heading">
        <h2 id="public-events-heading">Eventos</h2>
        {!groups ? <p className="empty">No se pudieron cargar los eventos. Inténtalo más tarde.</p> : (
          <>
            <h3>Próximos eventos</h3>
            {groups.upcoming.length ? <div className="event-grid">{groups.upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div> :
              <p className="empty">Por ahora no hay próximos eventos anunciados.</p>}
            {groups.archive.length > 0 && (
              <>
                <h3>Archivo de encuentros</h3>
                <div className="event-grid">{groups.archive.map((event) => <EventCard key={event.id} event={event} />)}</div>
              </>
            )}
          </>
        )}
      </section>
      <section id="cotizar" className="section">
        <p className="eyebrow">El siguiente encuentro</p><h2>Cuéntanos tu idea.</h2>
        <p className="muted">El formulario de cotización se implementará como un módulo independiente y guardará las solicitudes para el equipo.</p>
      </section>
      <footer>© {new Date().getFullYear()} Centro de Convenciones ULEAM · Manta, Manabí</footer>
    </main>
  )
}
