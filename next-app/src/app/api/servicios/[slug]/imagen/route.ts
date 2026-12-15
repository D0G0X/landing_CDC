import { nestApi } from "@/infrastructure/api/nest-api-client"

export async function GET(_request: Request, {params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return new Response(null,{status:404})
  const response=await nestApi(`services/slug/${encodeURIComponent(slug)}/image`)
  if(!response.ok) return new Response(null,{status:response.status})
  return new Response(response.body,{headers:{"Content-Type":response.headers.get("Content-Type")??"image/webp","Cache-Control":"public, max-age=3600"}})
}
