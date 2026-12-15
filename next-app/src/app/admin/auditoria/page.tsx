import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"

export const dynamic="force-dynamic"
type Entry={id:string;actor_role:string;action:string;entity_type:string;entity_id:string|null;details:Record<string,unknown>;created_at:string}
const when=new Intl.DateTimeFormat("es-EC",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Guayaquil"})
export default async function AuditPage(){
  await requireAdminPage()
  let result:{items:Entry[];total:number}|null=null
  try{result=await nestJson("admin/operations/audit",{},true)}catch{/* API/migración pendiente */}
  return <section className="section"><p className="eyebrow eyebrow-dash">Control interno</p><h1 className="admin-heading">Actividad <em>administrativa.</em></h1><p className="lead">Registro de cambios en catálogos y operaciones. Las notas y datos personales de solicitudes no se replican en esta bitácora.</p>
    {!result?<p className="empty">No se pudo cargar la bitácora. Verifica Nest y la migración operativa.</p>:!result.items.length?<p className="empty">Todavía no se han registrado acciones administrativas.</p>:<><p>{result.total} acciones recientes</p><div className="admin-grid">{result.items.map(item=><article className="admin-card" key={item.id}><p className="eyebrow">{when.format(new Date(item.created_at))} · {item.actor_role}</p><h2>{item.action}</h2><p>{item.entity_type}{item.entity_id?` · ${item.entity_id}`:""}</p>{Object.keys(item.details??{}).length>0&&<pre>{JSON.stringify(item.details,null,2)}</pre>}</article>)}</div></>}
  </section>
}
