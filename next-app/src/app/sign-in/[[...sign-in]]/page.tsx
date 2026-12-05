import { SignIn } from "@clerk/nextjs"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default function SignInPage() {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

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
              <small>ULEAM · Manta, Manabí</small>
            </span>
          </Link>
          <Link className="topbar-back" href="/">
            Volver al sitio →
          </Link>
        </div>
      </header>
      <main className="shell auth-page">
        <div className="auth-split">
          <div>
            <p className="eyebrow eyebrow-dash">Acceso administrativo</p>
            <h1 className="auth-heading">
              Gestión interna
              <br />
              <em>del centro.</em>
            </h1>
            <p className="lead">
              Inicia sesión con tu cuenta autorizada. El acceso al panel se valida primero con Clerk y luego contra el
              registro activo en <code>admin_users</code>.
            </p>
            <ul className="auth-checklist">
              <li>
                <span>01</span> Eventos, programación y galerías fotográficas
              </li>
              <li>
                <span>02</span> Revisión y seguimiento de cotizaciones
              </li>
              <li>
                <span>03</span> Moderación de reseñas antes de publicar
              </li>
            </ul>
          </div>
          <div className="auth-panel">
            {clerkConfigured ? (
              <SignIn fallbackRedirectUrl="/admin" />
            ) : (
              <p className="empty">
                Falta configurar <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> y{" "}
                <code>CLERK_SECRET_KEY</code> en <code>.env.local</code>.
              </p>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
