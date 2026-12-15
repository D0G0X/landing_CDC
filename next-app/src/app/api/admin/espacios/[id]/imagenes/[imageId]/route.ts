import { nestApi } from "@/infrastructure/api/nest-api-client"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"

export const dynamic = "force-dynamic"
export async function GET(_request:Request,{params}:{params:Promise<{id:string;imageId:string}>}) {
  try { await requireAdminAction() } catch(error) {
    if(error instanceof AdminAuthorizationError) return new Response(null,{status:error.statusCode,headers:{"Cache-Control":"private,no-store"}})
    throw error
  }
  const {id,imageId}=await params
  if(!isUuid(id)||!isUuid(imageId)) return new Response(null,{status:404,headers:{"Cache-Control":"private,no-store"}})
  const response=await nestApi(`spaces/admin/${id}/images/${imageId}`,{},true)
  if(!response.ok) return new Response(null,{status:response.status,headers:{"Cache-Control":"private,no-store"}})
  return new Response(await response.arrayBuffer(),{headers:{"Content-Type":response.headers.get("Content-Type")??"image/webp","Cache-Control":"private,no-store"}})
}
