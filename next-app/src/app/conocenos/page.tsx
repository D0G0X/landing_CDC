import Image from "next/image"
import type { Metadata } from "next"
import centerImage from "../../../../src/assets/uleam-convention-center-hero.jpeg"
import { PublicPage } from "../public-site"

export const metadata: Metadata = {
  title: "Conócenos | Centro de Convenciones del Pacífico",
  description: "Conoce el Centro de Convenciones del Pacífico y su respaldo institucional de la ULEAM en Manta.",
}

export default function AboutPage() {
  return <PublicPage eyebrow="Un lugar para encontrarnos" title="Un Centro para reunir ideas." intro="El Centro de Convenciones del Pacífico es un espacio institucional de la Universidad Laica Eloy Alfaro de Manabí para encuentros académicos, empresariales e institucionales en Manta.">
    <Image className="public-photo" src={centerImage} alt="Visualización arquitectónica del Centro de Convenciones del Pacífico" priority sizes="(max-width: 900px) 100vw, 1180px" />
    <section className="public-content-grid public-section">
      <article className="public-content-card"><p className="eyebrow">Respaldo institucional</p><h2>ULEAM</h2><p>El Centro forma parte de la Universidad Laica Eloy Alfaro de Manabí. Su propuesta está vinculada con el encuentro, el intercambio de conocimiento y la actividad institucional.</p></article>
      <article className="public-content-card"><p className="eyebrow">Ubicación general</p><h2>Manta, Manabí</h2><p>El Centro se encuentra en Manta, Ecuador. La dirección y los accesos oficiales se incorporarán cuando sean confirmados por la institución.</p></article>
    </section>
    <section className="public-section"><h2>Manta en el mapa</h2><p className="public-note">Mapa referencial de la ciudad de Manta; no señala la ubicación precisa del Centro.</p>
      <iframe className="public-map-frame" title="Mapa referencial de Manta, Manabí" loading="lazy" src="https://maps.google.com/maps?q=Manta%2C%20Manab%C3%AD%2C%20Ecuador&output=embed" referrerPolicy="no-referrer-when-downgrade" />
    </section>
  </PublicPage>
}
