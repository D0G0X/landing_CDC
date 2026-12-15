import Link from "next/link"
import { requireAdminPage } from "@/lib/admin-guard"

export const dynamic = "force-dynamic"

export default async function AdminHomePage() {
  const admin = await requireAdminPage()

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
