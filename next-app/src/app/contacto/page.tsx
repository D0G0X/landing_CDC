import type { Metadata } from "next"
import Link from "next/link"
import { PublicPage } from "../public-site"

export const metadata: Metadata = { title: "Contacto | Centro de Convenciones del Pacífico", description: "Contacta al Centro de Convenciones del Pacífico, en Manta, Ecuador." }

export default function ContactPage() {
  return <PublicPage eyebrow="Conversemos" title="Tu próximo encuentro empieza aquí." intro="Cuéntanos qué tienes en mente. El equipo del Centro de Convenciones del Pacífico podrá orientarte sobre el siguiente paso.">
    <section className="public-content-grid">
      <article className="public-content-card"><p className="eyebrow">Correo institucional</p><h2>Escríbenos</h2><p>Para consultas e información general.</p><a href="mailto:ccpac@uleam.edu.ec">ccpac@uleam.edu.ec ↗</a></article>
      <article className="public-content-card"><p className="eyebrow">Contacto telefónico</p><h2>Llámanos</h2><p>Comunícate con el equipo del Centro.</p><a href="tel:+593958951061">095 895 1061 ↗</a></article>
    </section>
    <section className="public-content-card public-section"><p className="eyebrow">Manta, Manabí · Ecuador</p><h2>Solicita información para tu evento.</h2><p>El envío de una solicitud no confirma una reserva. Fechas y espacios estarán sujetos a verificación y confirmación.</p><Link href="/cotizar" className="header-cta">Solicitar cotización ↗</Link></section>
    <p className="public-note public-section">La dirección exacta y los canales institucionales adicionales se publicarán cuando estén confirmados oficialmente.</p>
  </PublicPage>
}
