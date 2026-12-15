import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { saveEventType, changeEventTypePublication } from "./actions"

export const dynamic="force-dynamic"
type EventType={id:string;name:string;slug:string;description:string;status:"draft"|"published"|"hidden";display_order:number}
const labels={draft:"Borrador",published:"Publicado",hidden:"Oculto"}
function Fields({item}:{item?:EventType}){return <><label>Nombre<input name="name" required maxLength={120} defaultValue={item?.name}/></label><label>Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={item?.slug}/></label><label>Descripción<textarea name="description" maxLength={2000} rows={3} defaultValue={item?.description}/></label><label>Orden<input name="displayOrder" type="number" min={0} max={10000} defaultValue={item?.display_order??0}/></label></>}

export default async function EventTypesPage(){
  const admin=await requireAdminPage(); let items:EventType[]|null=null
  try{items=await nestJson("event-types/admin/list",{},true)}catch{/* API no disponible */}
  return <section className="section"><p className="eyebrow eyebrow-dash">Formulario de cotización</p><h1 className="admin-heading">Tipologías de <em>evento.</em></h1><p className="lead">Las tipologías publicadas aparecen en el catálogo y en el formulario. No agregues opciones sin autorización institucional.</p>
    <details className="admin-card" open><summary>Crear tipología en borrador</summary><RequestForm action={saveEventType.bind(null,null)} label="Guardar borrador"><Fields/></RequestForm></details>
    {items===null?<p className="empty">No se pudo consultar el catálogo de tipologías.</p>:items.length===0?<p className="empty">No hay tipologías registradas.</p>:items.map(item=><details className="admin-card" key={item.id}><summary>{item.name} · {labels[item.status]}</summary><RequestForm action={saveEventType.bind(null,item.id)} label="Guardar cambios"><Fields item={item}/></RequestForm>{admin.role==="admin"&&<RequestForm action={changeEventTypePublication} label={item.status==="published"?"Ocultar tipología":"Publicar tipología"}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value={item.status==="published"?"hidden":"published"}/></RequestForm>}</details>)}
  </section>
}
