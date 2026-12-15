import { UserButton } from "@clerk/nextjs"
import ClerkLayout from "../clerk-layout"
import Link from "next/link"
import { requireAdminPage } from "@/lib/admin-guard"

export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdminPage()

  return (
    <ClerkLayout>
      <header className="editorial-topbar">
        <div className="editorial-topbar-inner">
          <Link className="brand-mark-group" href="/admin">
            <span className="brand-mark" aria-hidden="true">
              CCP
              <span />
            </span>
            <span className="brand-title">
              <strong>CCP · ULEAM · Admin</strong>
              <small>Panel de gestión</small>
            </span>
          </Link>
          <nav className="topbar-nav" aria-label="Navegación administrativa">
            <Link href="/admin">Inicio</Link>
            <Link href="/admin/eventos">Eventos</Link>
            <Link href="/admin/cotizaciones">Cotizaciones</Link>
            <Link href="/admin/resenas">Reseñas</Link>
            <Link href="/admin/visitas">Visitas</Link>
            <Link href="/admin/espacios">Espacios</Link>
            <Link href="/admin/servicios">Servicios</Link>
            <Link href="/admin/tipologias">Tipologías</Link>
            <Link href="/admin/auditoria">Auditoría</Link>
            <Link href="/admin/calendario">Calendario</Link>
            <Link href="/admin/usuarios">Usuarios</Link>
            <Link href="/">Sitio público</Link>
          </nav>
          <div className="admin-user-bar">
            <div className="admin-user-meta">
              <strong>{admin.fullName}</strong>
              <span className="admin-badge">{admin.role}</span>
            </div>
            <UserButton />
          </div>
        </div>
      </header>
      <main className="shell">{children}</main>
    </ClerkLayout>
  )
}
