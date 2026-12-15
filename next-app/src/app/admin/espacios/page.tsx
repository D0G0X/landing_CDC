import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { saveSpace, changeSpacePublicationFromForm } from "./actions"
import { SpaceGalleryEditor } from "./space-gallery-editor"

export const dynamic="force-dynamic"
type Space={id:string;name:string;slug:string;status:"draft"|"published"|"hidden";summary:string;description:string;dimensions:string|null;area_sqm:number|null;technical_features:string[];equipment:string[];space_images:Array<{id:string;alt_text:string;is_cover:boolean;display_order:number}>;space_capacities:Array<{id:string;setup_type:string;capacity:number|null;is_verified:boolean;source_note:string|null}>}
const statusLabel={draft:"Borrador",published:"Publicado",hidden:"Oculto"}

function SpaceFields({space}:{space?:Space}){return <>
  <label>Nombre<input name="name" required maxLength={160} defaultValue={space?.name}/></label>
  <label>Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={space?.slug} placeholder="gran-salon"/></label>
  <label>Resumen<input name="summary" maxLength={300} defaultValue={space?.summary}/></label>
  <label>Descripción<textarea name="description" rows={4} maxLength={6000} required defaultValue={space?.description}/></label>
  <label>Área en m² (solo dato validado)<input name="areaSqm" type="number" min="0.01" step="0.01" defaultValue={space?.area_sqm??""}/></label>
  <label>Dimensiones confirmadas<input name="dimensions" maxLength={120} defaultValue={space?.dimensions??""}/></label>
  <label>Características técnicas confirmadas<textarea name="technicalFeatures" rows={3} defaultValue={space?.technical_features?.join("\n")}/></label>
  <label>Equipamiento confirmado<textarea name="equipment" rows={3} defaultValue={space?.equipment?.join("\n")}/></label>
  <label>Capacidades por montaje (una por línea: Montaje | cantidad | si/no verificada | referencia documental)<textarea name="capacityData" rows={4} defaultValue={space?.space_capacities?.map((row)=>`${row.setup_type} | ${row.capacity??""} | ${row.is_verified?"si":"no"} | ${row.source_note??""}`).join("\n")}/></label>
  <p className="public-note">Solo los administradores pueden marcar una capacidad como verificada; debe incluir una referencia de respaldo. Las capacidades no verificadas no se muestran al público.</p>
</>}

export default async function AdminSpacesPage(){
  const admin=await requireAdminPage()
  let spaces:Space[]|null=null
  try{spaces=await nestJson("spaces/admin/list",{},true)}catch{/* API o migración pendiente */}
  return <section className="section"><p className="eyebrow eyebrow-dash">Contenido institucional</p><h1 className="admin-heading">Gestión de <em>espacios.</em></h1>
    <p className="lead">Los borradores no se muestran al público. Para publicar se necesita descripción y portada; capacidades y planos solo se publican tras validación.</p>
    <details className="admin-card" open><summary>Crear ficha en borrador</summary><RequestForm action={saveSpace.bind(null,null)} label="Guardar borrador"><SpaceFields/></RequestForm></details>
    {spaces===null?<p className="empty" role="alert">No se pudo consultar el catálogo. Comprueba que aplicaste la migración de la plataforma y que Nest está conectado.</p>:spaces.length===0?<p className="empty">No hay espacios registrados. Los nombres propuestos esperan validación.</p>:spaces.map(space=><details className="admin-card space-admin-entry" key={space.id}>
      <summary>{space.name} · {statusLabel[space.status]}</summary>
      <RequestForm action={saveSpace.bind(null,space.id)} label="Guardar cambios"><SpaceFields space={space}/></RequestForm>
      <SpaceGalleryEditor spaceId={space.id} images={space.space_images} editable={admin.role==="admin"||space.status==="draft"}/>
      {admin.role==="admin"&&<RequestForm action={changeSpacePublicationFromForm} label={space.status==="published"?"Ocultar espacio":"Publicar espacio"}><input type="hidden" name="id" value={space.id}/><input type="hidden" name="status" value={space.status==="published"?"hidden":"published"}/></RequestForm>}
    </details>)}
  </section>
}
