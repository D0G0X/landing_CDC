import { nestApi, nestJson } from "@/infrastructure/api/nest-api-client"

export async function GET() {
  try {
    return Response.json(await nestJson("reviews"))
  } catch {
    return Response.json({ error: "No se pudieron cargar las reseñas." }, { status: 502 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true })
    const response = await nestApi("reviews", {
      method: "POST",
      body: JSON.stringify({ fullName: body.fullName, rating: body.rating, comment: body.comment }),
    })
    const payload = await response.json().catch(() => null)
    return Response.json(payload ?? { ok: response.ok }, { status: response.status })
  } catch {
    return Response.json({ message: "No se pudo enviar la reseña. Inténtalo de nuevo." }, { status: 502 })
  }
}
