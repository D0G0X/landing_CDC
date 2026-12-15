import { nestApi } from "@/infrastructure/api/nest-api-client"
import { encodeEventPhoto } from "@/infrastructure/storage/encode-event-photo"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"
import { EventInputError } from "@/application/events/manage-events"
import { maxPhotoBytes } from "@/domain/entities/event-photo"

export const runtime = "nodejs"

async function idFrom(params: Promise<{id:string}>) {
  const { id } = await params
  if (!isUuid(id)) throw new EventInputError("Servicio no válido.")
  return id
}

export async function POST(request: Request, { params }: { params: Promise<{id:string}> }) {
  try {
    await requireAdminAction()
    const id = await idFrom(params)
    if (request.headers.get("X-Service-Upload") !== "1") return new Response(null,{status:403})
    if (Number(request.headers.get("Content-Length")) > maxPhotoBytes + 64 * 1024) return Response.json({error:"La imagen supera el máximo de 4 MiB."},{status:413})
    const form = await request.formData().catch(() => null)
    const photo = form?.get("photo")
    if (!(photo instanceof File)) throw new EventInputError("Selecciona una imagen válida.")
    const bytes = await encodeEventPhoto(photo)
    const copy = new Uint8Array(bytes.byteLength); copy.set(bytes)
    const body = new FormData(); body.set("file", new Blob([copy.buffer], {type:"image/webp"}), "service.webp")
    const response = await nestApi(`services/admin/${id}/image`, {method:"POST", body}, true)
    if (!response.ok) { const payload=await response.json().catch(()=>null); return Response.json({error:payload?.message??"No se pudo guardar la imagen."},{status:response.status}) }
    return Response.json({ok:true})
  } catch (error) {
    if (error instanceof AdminAuthorizationError) return Response.json({error:error.message},{status:error.statusCode})
    if (error instanceof EventInputError) return Response.json({error:error.message},{status:400})
    console.error("Error al subir una imagen del servicio",error)
    return Response.json({error:"No se pudo subir la imagen. Inténtalo de nuevo."},{status:500})
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{id:string}> }) {
  try {
    await requireAdminAction()
    const id = await idFrom(params)
    const response = await nestApi(`services/admin/${id}/image`, {method:"DELETE"}, true)
    if (!response.ok) { const payload=await response.json().catch(()=>null); return Response.json({error:payload?.message??"No se pudo quitar la imagen."},{status:response.status}) }
    return Response.json({ok:true})
  } catch (error) {
    if (error instanceof AdminAuthorizationError) return Response.json({error:error.message},{status:error.statusCode})
    if (error instanceof EventInputError) return Response.json({error:error.message},{status:400})
    return Response.json({error:"No se pudo quitar la imagen."},{status:500})
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{id:string}> }) {
  try {
    await requireAdminAction()
    const id=await idFrom(params)
    const response=await nestApi(`services/admin/${id}/image`,{},true)
    if (!response.ok) return new Response(null,{status:response.status})
    return new Response(response.body,{headers:{"Content-Type":response.headers.get("Content-Type")??"image/webp","Cache-Control":"private, no-store"}})
  } catch(error) {
    if(error instanceof AdminAuthorizationError) return new Response(null,{status:error.statusCode})
    return new Response(null,{status:500})
  }
}
