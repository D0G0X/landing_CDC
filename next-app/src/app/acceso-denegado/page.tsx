import { SignOutButton } from "@clerk/nextjs"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getAdminSession } from "@/lib/admin-guard"

export const dynamic = "force-dynamic"

export default async function AccessDeniedPage() {
  const session = await getAdminSession()

  if (session.status === "unauthenticated") {
    redirect("/sign-in")
  }

  if (session.status === "authorized") {
    redirect("/admin")
  }

  return (
    <>
      <header className="editorial-topbar">
        <div className="editorial-topbar-inner">
          <Link className="brand-mark-group" href="/">
            <span className="brand-mark" aria-hidden="true">
              CCU
              <span />
            </span>
            <span className="brand-title">
              <strong>Centro de Convenciones</strong>
              <small>ULEAM · Acceso restringido</small>
            </span>
          </Link>
          <Link className="topbar-back" href="/">
            Volver al sitio →
          </Link>
        </div>
      </header>
      <main className="shell auth-page">
        <section className="denied-card">
          <p className="eyebrow eyebrow-dash">403 · Acceso restringido</p>
          <h1 className="auth-heading">
            Tu cuenta aún no tiene
            <br />
            <em>permiso de panel.</em>
          </h1>
          <p className="lead">
            {session.reason === "insufficient_role"
              ? `Tu rol actual (${session.role}) no tiene permiso para esta sección.`
              : "Iniciaste sesión correctamente en Clerk, pero este usuario no está registrado o activo en la tabla admin_users."}
          </p>
          <div>
            <p className="muted" style={{ marginBottom: 4 }}>
              Copia este ID de Clerk y regístralo en <code>public.admin_users</code>:
            </p>
            <code className="code-chip">{session.userId}</code>
          </div>
          <div className="action-row">
            <SignOutButton redirectUrl="/">
              <button type="button" className="btn">
                Cerrar sesión
              </button>
            </SignOutButton>
            <Link className="btn btn-secondary" href="/">
              Ir al inicio
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
