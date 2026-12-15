import type { Metadata } from "next"
import heroImage from "../../../../src/assets/uleam-convention-center-hero.jpeg"
import { PublicPage, PendingContent } from "../public-site"
import { VisitRequestForm } from "../visitas/visit-form"

export const metadata: Metadata = { title: "Explora | Centro de Convenciones del Pacífico", description: "Video y recursos para conocer el Centro de Convenciones del Pacífico." }

export default function ExplorePage() {
  return <PublicPage eyebrow="Descubre el Centro y Manta" title="Explora." intro="Una primera mirada al proyecto y a su entorno en Manta, Manabí.">
    <section><p className="eyebrow">Video institucional</p><h2 className="public-section">Un espacio para encontrarnos.</h2><video className="public-explore-video" controls playsInline preload="metadata" poster={heroImage.src} aria-label="Video institucional del Centro de Convenciones del Pacífico"><source src="/media/uleam-project-film-new.mp4" type="video/mp4" />Tu navegador no puede reproducir este video.</video></section>
    <section className="public-content-grid public-section"><article className="public-content-card"><p className="eyebrow">Recorrido virtual</p><h2>Próximamente</h2><p>La experiencia 360° estará disponible cuando se integren panorámicas oficiales de salones, accesos y áreas comunes.</p></article><article className="public-content-card"><p className="eyebrow">Plano general</p><h2>En preparación</h2><p>El plano se incorporará cuando el Centro disponga de un recurso aprobado para publicar.</p></article></section>
    <section className="public-section"><p className="eyebrow">Manta · Manabí · Ecuador</p><h2>Descubre Manta.</h2><p className="public-note">La información sobre conectividad, oferta hotelera y atractivos de la ciudad se añadirá tras su validación institucional.</p><PendingContent title="Contenido de destino en preparación." detail="No se muestran distancias, tiempos de traslado ni recomendaciones sin una fuente institucional validada." /></section>
    <section className="public-section"><p className="eyebrow">Conoce el Centro</p><h2>Solicita una visita.</h2><p className="public-note">La recepción de esta solicitud no confirma la visita; el equipo coordinará contigo una fecha.</p><VisitRequestForm /></section>
  </PublicPage>
}
