"use server"
import { revalidatePath } from "next/cache"
import { isStatus } from "@/application/quotations/validation"
import { getAdminQuotationsRepository } from "@/infrastructure/container"
import { requireAdminAction } from "@/lib/admin-guard"
import { nestJson } from "@/infrastructure/api/nest-api-client"

export async function updateQuotation(id: string, version: string, data: FormData) {
  await requireAdminAction()
  const status = data.get("status")
  const notes = data.get("notes")
  if (!isStatus(status) || typeof notes !== "string" || notes.length > 4000)
    return { ok: false, message: "Revisa el estado y las notas (máximo 4000 caracteres)." }
  try {
    const updated = await getAdminQuotationsRepository().update(id, version, status, notes.trim())
    if (!updated) return { ok: false, message: "La solicitud cambió. Recarga la página para revisar la última versión." }
  } catch { return { ok: false, message: "No se pudieron guardar los cambios." } }
  revalidatePath("/admin/cotizaciones")
  return { ok: true, message: "Cambios guardados." }
}

export async function confirmQuotationReservation(quotationId:string,data:FormData) {
  await requireAdminAction(["admin"])
  const toIso=(key:string)=>{const value=String(data.get(key)??"");return value?new Date(`${value}:00-05:00`).toISOString():""}
  const input={quotationId,spaceId:String(data.get("spaceId")??""),startsAt:toIso("startsAt"),endsAt:toIso("endsAt")}
  if(!input.spaceId||!input.startsAt||!input.endsAt||!Number.isFinite(Date.parse(input.startsAt))||!Number.isFinite(Date.parse(input.endsAt)))return{ok:false,message:"Selecciona espacio, inicio y fin válidos."}
  try{await nestJson("calendar/admin/from-quotation",{method:"POST",body:JSON.stringify(input)},true);revalidatePath("/admin/calendario");revalidatePath("/admin/cotizaciones");return{ok:true,message:"Reserva confirmada y bloqueada en el calendario."}}
  catch(error){return{ok:false,message:error instanceof Error?error.message:"No se pudo confirmar la reserva."}}
}
