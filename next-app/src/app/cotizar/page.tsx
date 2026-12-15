import type { Metadata } from "next"
import Link from "next/link"
import { QuotationForm } from "../cotizaciones/quotation-form"
import "./quote-page.css"

export const metadata: Metadata = {
  title: "Solicitar cotización | Centro de Convenciones del Pacífico",
  description: "Cuéntanos sobre tu evento y solicita información al Centro de Convenciones del Pacífico.",
}

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ espacio?: string }> }) {
  const { espacio } = await searchParams
  return (
    <main className="landing-page quote-standalone">
      <header className="site-header">
        <div className="landing-shell header-inner">
          <Link href="/" className="brand" aria-label="Centro de Convenciones del Pacífico, inicio">
            <span className="brand-copy">
              <strong>CENTRO DE CONVENCIONES</strong>
              <small>DEL PACÍFICO · ULEAM</small>
            </span>
          </Link>
          <Link href="/" className="header-cta">Volver al inicio</Link>
        </div>
      </header>
      <section className="quote-section quote-standalone-section">
        <div className="landing-shell section-space">
          <div className="quote-heading">
            <p className="eyebrow">El siguiente capítulo lo escribimos juntos</p>
            <span aria-hidden="true">↗</span>
          </div>
          <div className="quote-layout">
            <div>
              <h1 className="story-heading">Cuéntanos <br />tu <em>idea.</em></h1>
              <p className="quote-standalone-intro">Comparte los detalles iniciales de tu encuentro. El envío no constituye una reserva; las fechas y los espacios quedan sujetos a revisión y confirmación del equipo del Centro.</p>
            </div>
            <div className="quote-form-panel">
              <QuotationForm initialSpace={espacio} />
              <p className="quote-privacy-note">Tu solicitud será revisada por el equipo del Centro de Convenciones del Pacífico.</p>
            </div>
          </div>
          <Link href="/#contacto" className="quote-back-link">Volver al sitio principal</Link>
        </div>
      </section>
    </main>
  )
}
