import { NextResponse } from "next/server"
import { nestApi } from "@/infrastructure/api/nest-api-client"

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; imageId: string }> }) {
  const { slug, imageId } = await params
  const response = await nestApi(`spaces/${encodeURIComponent(slug)}/images/${encodeURIComponent(imageId)}`)
  if (!response.ok) return new NextResponse(null, { status: response.status })
  return new NextResponse(await response.arrayBuffer(), { headers: {
    "Content-Type": response.headers.get("Content-Type") ?? "image/webp",
    "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
  } })
}
