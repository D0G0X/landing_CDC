"use server"
import { nestJson } from "@/infrastructure/api/nest-api-client"

export async function submitVisit(data: FormData) {
  if (String(data.get("website") ?? "").trim()) return { ok: true, message: "Su solicitud fue recibida." }
  const input = Object.fromEntries(["fullName", "organization", "email", "phone", "visitType", "preferredDate", "estimatedVisitors", "notes", "idempotencyKey"].map((name) => [name, String(data.get(name) ?? "").trim()]))
  try {
    const result = await nestJson<{ trackingReference: string }>("visits", { method: "POST", body: JSON.stringify(input) })
    return { ok: true, trackingReference: result.trackingReference, message: "Recibimos tu solicitud de visita. La fecha está pendiente de coordinación y confirmación por parte del equipo del Centro." }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "No se pudo enviar la solicitud. Inténtalo de nuevo." }
  }
}
