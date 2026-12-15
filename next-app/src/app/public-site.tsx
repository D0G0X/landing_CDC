import Link from "next/link"
import type { ReactNode } from "react"

const links = [
  ["Inicio", "/"], ["Conócenos", "/conocenos"], ["Espacios", "/espacios"],
  ["Eventos", "/eventos"], ["Servicios", "/servicios"], ["Explora", "/explora"], ["Contacto", "/contacto"],
] as const

export function PublicSiteHeader() {
  return <header className="site-header public-site-header"><div className="landing-shell header-inner">
    <Link href="/" className="brand" aria-label="Centro de Convenciones del Pacífico, inicio">
      <span className="brand-copy"><strong>CENTRO DE CONVENCIONES</strong><small>DEL PACÍFICO · ULEAM</small></span>
    </Link>
    <nav aria-label="Navegación principal">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <Link href="/cotizar" className="header-cta">Solicitar cotización <span aria-hidden="true">↗</span></Link>
  </div></header>
}

export function PublicSiteFooter() {
  return <footer className="public-site-footer"><div className="landing-shell public-footer-inner">
    <div><strong>Centro de Convenciones del Pacífico</strong><p>Respaldo institucional de la Universidad Laica Eloy Alfaro de Manabí.</p></div>
    <div><a href="mailto:ccpac@uleam.edu.ec">ccpac@uleam.edu.ec</a><a href="tel:+593958951061">095 895 1061</a><span>Manta, Manabí · Ecuador</span></div>
    <small>© {new Date().getFullYear()} CCP · ULEAM</small>
  </div></footer>
}

export function PublicPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return <div className="public-page"><PublicSiteHeader/><main className="landing-shell public-page-main">
    <header className="public-page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{intro}</p></header>{children}
  </main><PublicSiteFooter/></div>
}

export function PendingContent({ title, detail }: { title: string; detail: string }) {
  return <div className="public-pending"><span aria-hidden="true">✳</span><h2>{title}</h2><p>{detail}</p></div>
}
