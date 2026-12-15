import Link from "next/link"
import { requireAdminPage } from "@/lib/admin-guard"
import { nestJson } from "@/infrastructure/api/nest-api-client"

export const dynamic = "force-dynamic"

export default async function AdminHomePage() {
  const admin = await requireAdminPage()
  const metrics = await nestJson<{publishedEvents:number;draftEvents:number;openQuotations:number;pendingReviews:number;receivedVisits:number}>("admin/operations/overview",{},true).catch(()=>null)

  return (
    <>
      <section className="admin-hero">
        <p className="eyebrow eyebrow-dash">Panel privado · Sesión verificada</p>
        <h1 className="admin-heading">
          Bienvenido, <em>{admin.fullName}.</em>
        </h1>
        <p className="lead">
          Sesión validada en servidor como <strong>{admin.role}</strong> ({admin.email}). Cada subruta y acción dentro
          de <code>/admin</code> reutiliza la protección de Clerk y <code>admin_users</code>.
        </p>
      </section>
      <section className="section" aria-labelledby="admin-metrics-heading">
        <p className="eyebrow eyebrow-dash">Estado operativo</p><h2 id="admin-metrics-heading">Resumen.</h2>
        {!metrics?<p className="public-note">Las métricas aparecerán cuando Nest y la migración operativa estén disponibles.</p>:<div className="admin-grid">
          <article className="admin-card"><p className="eyebrow">Eventos publicados</p><strong className="admin-heading">{metrics.publishedEvents}</strong><p className="muted">{metrics.draftEvents} borradores</p></article>
          <article className="admin-card"><p className="eyebrow">Cotizaciones recibidas</p><strong className="admin-heading">{metrics.openQuotations}</strong><p className="muted">Pendientes de revisión</p></article>
          <article className="admin-card"><p className="eyebrow">Reseñas</p><strong className="admin-heading">{metrics.pendingReviews}</strong><p className="muted">Pendientes de moderación</p></article>
          <article className="admin-card"><p className="eyebrow">Visitas solicitadas</p><strong className="admin-heading">{metrics.receivedVisits}</strong><p className="muted">Pendientes de coordinación</p></article>
        </div>}
      </section>
      <section className="section">
        <p className="eyebrow eyebrow-dash">Módulos del equipo</p>
        <h2>Áreas de gestión</h2>
        <div className="admin-grid">
          <article className="admin-card">
            <div>
              <p className="eyebrow">01 · Stalin</p>
              <h3>Eventos y galería</h3>
              <p className="muted">Registro, edición, publicación y ordenamiento de imágenes en /admin/eventos.</p>
            </div>
            <Link className="admin-card-link" href="/admin/eventos">
              Abrir módulo →
            </Link>
          </article>
          <article className="admin-card"><div><p className="eyebrow">08 · Catálogo</p><h3>Tipologías de evento</h3><p className="muted">Opciones disponibles para solicitudes de cotización.</p></div><Link className="admin-card-link" href="/admin/tipologias">Administrar tipologías →</Link></article>
          <article className="admin-card"><div><p className="eyebrow">09 · Control interno</p><h3>Bitácora</h3><p className="muted">Registro de cambios administrativos recientes.</p></div><Link className="admin-card-link" href="/admin/auditoria">Ver actividad →</Link></article>
          <article className="admin-card"><div><p className="eyebrow">04 · Coordinación</p><h3>Solicitudes de visita</h3><p className="muted">Revisión y seguimiento de visitas técnicas o institucionales.</p></div><Link className="admin-card-link" href="/admin/visitas">Abrir módulo →</Link></article>
          <article className="admin-card"><div><p className="eyebrow">05 · Contenido</p><h3>Espacios y servicios</h3><p className="muted">Catálogos preparados para gestionar fichas aprobadas.</p></div><Link className="admin-card-link" href="/admin/espacios">Administrar espacios →</Link></article>
          <article className="admin-card"><div><p className="eyebrow">06 · Operaciones</p><h3>Calendario interno</h3><p className="muted">Vista privada para coordinar ocupación, montaje, desmontaje y bloqueos.</p></div><Link className="admin-card-link" href="/admin/calendario">Abrir calendario →</Link></article>
          <article className="admin-card"><div><p className="eyebrow">07 · Seguridad</p><h3>Usuarios administrativos</h3><p className="muted">Lista de acceso para cuentas existentes de Clerk.</p></div><Link className="admin-card-link" href="/admin/usuarios">Gestionar acceso →</Link></article>
          <article className="admin-card">
            <div>
              <p className="eyebrow">02 · Dereck</p>
              <h3>Cotizaciones</h3>
              <p className="muted">Revisión, notas internas y cambio de estado de solicitudes en /admin/cotizaciones.</p>
            </div>
            <Link className="admin-card-link" href="/admin/cotizaciones">
              Abrir módulo →
            </Link>
          </article>
          <article className="admin-card">
            <div>
              <p className="eyebrow">03 · Alan</p>
              <h3>Reseñas</h3>
              <p className="muted">Moderación de reseñas pendientes antes de su publicación en /admin/resenas.</p>
            </div>
            <Link className="admin-card-link" href="/admin/resenas">
              Abrir módulo →
            </Link>
          </article>
        </div>
      </section>
    </>
  )
}
