import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { saveService, changeServicePublicationFromForm } from "../espacios/actions"
import { ServiceImageEditor } from "./service-image-editor"

export const dynamic="force-dynamic"
type Service={id:string;name:string;slug:string;description:string;status:"draft"|"published"|"hidden";display_order:number;image_storage_path:string|null}
const labels={draft:"Borrador",published:"Publicado",hidden:"Oculto"}
function Fields({service}:{service?:Service}){return <><label>Nombre<input name="name" required maxLength={160} defaultValue={service?.name}/></label><label>Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={service?.slug}/></label><label>Descripción<textarea name="description" rows={3} maxLength={4000} defaultValue={service?.description}/></label><p className="public-note">Añade solo servicios aprobados. No se publican precios ni disponibilidad sin validación.</p></>}

export default async function AdminServicesPage(){
  const admin=await requireAdminPage(); let services:Service[]|null=null
  try{services=await nestJson("services/admin/list",{},true)}catch{/* API o migración pendiente */}
  return <section className="section"><p className="eyebrow eyebrow-dash">Catálogo comercial</p><h1 className="admin-heading">Servicios y <em>tipologías.</em></h1>
    <details className="admin-card" open><summary>Crear servicio en borrador</summary><RequestForm action={saveService.bind(null,null)} label="Guardar borrador"><Fields/></RequestForm></details>
    {services===null?<p className="empty">No se pudo cargar el catálogo. Comprueba la migración de la plataforma.</p>:services.length===0?<p className="empty">No hay servicios publicados o en borrador.</p>:services.map(service=><details className="admin-card" key={service.id}><summary>{service.name} · {labels[service.status]}</summary>
      <RequestForm action={saveService.bind(null,service.id)} label="Guardar cambios"><Fields service={service}/></RequestForm>
      <ServiceImageEditor id={service.id} name={service.name} hasImage={Boolean(service.image_storage_path)}/>
      {admin.role==="admin"&&<RequestForm action={changeServicePublicationFromForm} label={service.status==="published"?"Ocultar servicio":"Publicar servicio"}><input type="hidden" name="id" value={service.id}/><input type="hidden" name="status" value={service.status==="published"?"hidden":"published"}/></RequestForm>}
    </details>)}
  </section>
}
