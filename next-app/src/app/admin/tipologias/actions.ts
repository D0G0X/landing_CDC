"use server"
import { revalidatePath } from "next/cache"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminAction } from "@/lib/admin-guard"

export async function saveEventType(id:string|null,data:FormData) {
  await requireAdminAction()
  const input={name:String(data.get("name")??"").trim(),slug:String(data.get("slug")??"").trim(),description:String(data.get("description")??"").trim(),displayOrder:Number(data.get("displayOrder")??0)}
  try { await nestJson(id?`event-types/admin/${id}`:"event-types/admin",{method:id?"PUT":"POST",body:JSON.stringify(input)},true); revalidatePath("/admin/tipologias"); revalidatePath("/servicios"); revalidatePath("/cotizar"); return {ok:true,message:id?"Tipología actualizada.":"Borrador creado."} }
  catch(error){return {ok:false,message:error instanceof Error?error.message:"No se pudo guardar la tipología."}}
}

export async function changeEventTypePublication(data:FormData) {
  await requireAdminAction(["admin"])
  const id=String(data.get("id")??""); const status=String(data.get("status")??"")
  if(status!=="published"&&status!=="hidden")return{ok:false,message:"Estado no válido."}
  try{await nestJson(`event-types/admin/${encodeURIComponent(id)}/publication`,{method:"POST",body:JSON.stringify({status})},true);revalidatePath("/admin/tipologias");revalidatePath("/servicios");revalidatePath("/cotizar");return{ok:true,message:status==="published"?"Tipología publicada.":"Tipología oculta."}}
  catch(error){return{ok:false,message:error instanceof Error?error.message:"No se pudo cambiar la publicación."}}
}
