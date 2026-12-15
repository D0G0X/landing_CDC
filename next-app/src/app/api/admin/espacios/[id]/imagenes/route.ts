import { nestApi } from "@/infrastructure/api/nest-api-client"
import { encodeEventPhoto } from "@/infrastructure/storage/encode-event-photo"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"
import { EventInputError } from "@/application/events/manage-events"
import { maxPhotoBytes } from "@/domain/entities/event-photo"

export const runtime = "nodejs"

export async function POST(request: Request, { params }: { params: Promise<{ id:string }> }) {
  try {
    await requireAdminAction()
    if (request.headers.get("X-Space-Upload") !== "1") return new Response(null,{status:403})
    const {id}=await params
    if(!isUuid(id)) return Response.json({error:"Espacio no válido."},{status:400})
    if(Number(request.headers.get("Content-Length"))>maxPhotoBytes+64*1024) return Response.json({error:"La imagen supera el máximo de 4 MiB."},{status:413})
    const form=await request.formData().catch(()=>null)
    const file=form?.get("photo"), altText=String(form?.get("altText")??"").trim()
    if(!(file instanceof File)||!altText||altText.length>300) throw new EventInputError("Selecciona una imagen válida y agrega su texto alternativo.")
    const bytes=await encodeEventPhoto(file)
    const copy=new Uint8Array(bytes.byteLength); copy.set(bytes)
    const body=new FormData(); body.set("altText",altText); body.set("file",new Blob([copy.buffer],{type:"image/webp"}),"space.webp")
    const response=await nestApi(`spaces/admin/${id}/images`,{method:"POST",body},true)
    if(!response.ok){const payload=await response.json().catch(()=>null);return Response.json({error:payload?.message??"No se pudo subir la imagen."},{status:response.status})}
    return Response.json({ok:true})
  } catch(error) {
    if(error instanceof AdminAuthorizationError) return Response.json({error:error.message},{status:error.statusCode})
    if(error instanceof EventInputError) return Response.json({error:error.message},{status:400})
    console.error("Error al subir una imagen del espacio",error)
    return Response.json({error:"No se pudo subir la imagen. Inténtalo de nuevo."},{status:500})
  }
}
