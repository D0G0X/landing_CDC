import type { Metadata } from "next"
import { complementaryServices, eventTypes } from "@/content/public-catalog"
import { PublicPage } from "../public-site"
import { nestJson } from "@/infrastructure/api/nest-api-client"

export const dynamic = "force-dynamic"
type Service={id:string;name:string;slug:string;description:string;image_storage_path:string|null}

export const metadata: Metadata = { title: "Servicios | Centro de Convenciones del Pacífico", description: "Tipologías y servicios complementarios para planificar encuentros en el Centro de Convenciones del Pacífico." }

export default async function ServicesPage() {
  let services:Service[]=[]; let types:Array<{id:string;name:string}>=[]
  try { services=await nestJson<Service[]>("services") } catch { /* API todavía no disponible */ }
  try { types=await nestJson<Array<{id:string;name:string}>>("event-types") } catch { /* Tipologías por validar */ }
  const visibleTypes=types.length?types.map(({name})=>name):eventTypes
  return <PublicPage eyebrow="Ideas para encontrarnos" title="Servicios para cada encuentro." intro="Cuéntanos qué tipo de evento estás planificando. El equipo revisará contigo las opciones disponibles para la fecha y los espacios solicitados.">
    <section><p className="eyebrow">Tipologías de evento</p><h2 className="public-section">Un lugar para distintos encuentros.</h2><div className="public-service-list">{visibleTypes.map((name, index) => <article className="public-service-item" key={name}><p className="eyebrow">{String(index + 1).padStart(2, "0")}</p><h3>{name}</h3></article>)}</div></section>
    {services.length>0&&<section className="public-section"><p className="eyebrow">Catálogo del Centro</p><h2>Servicios disponibles.</h2><div className="public-service-list">{services.map((service,index)=><article className="public-service-item" key={service.id}>{service.image_storage_path&&<img className="public-service-image" src={`/api/servicios/${service.slug}/imagen`} alt={`Imagen de ${service.name}`} loading="lazy"/>}<p className="eyebrow">{String(index+1).padStart(2,"0")}</p><h3>{service.name}</h3><p>{service.description}</p></article>)}</div></section>}
    <section className="public-section"><p className="eyebrow">Servicios complementarios</p><h2>Detalles que acompañan.</h2><div className="public-service-list">{complementaryServices.map((name, index) => <article className="public-service-item" key={name}><p className="eyebrow">{String(index + 1).padStart(2, "0")}</p><h3>{name}</h3></article>)}</div></section>
    <p className="public-note public-section">La disponibilidad y condiciones de cada servicio se revisan caso por caso. Esta lista no constituye una oferta comercial ni confirma disponibilidad.</p>
  </PublicPage>
}
