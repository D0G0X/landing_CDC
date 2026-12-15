"use server"
import { readQuotation } from "@/application/quotations/validation"
import { getQuotationsRepository } from "@/infrastructure/container"

export async function submitQuotation(data: FormData) {
  if (String(data.get("website") ?? "").trim()) return { ok: true, message: "Su solicitud fue recibida." }
  let input
  try { input = readQuotation(data) }
  catch (error) { return { ok: false, message: error instanceof Error ? error.message : "Revisa los datos." } }
  try {
    const result = await getQuotationsRepository().create(input)
    return { ok: true, trackingReference: result.trackingReference, message: "Su solicitud ha sido recibida correctamente. El envío de esta solicitud no constituye una reserva definitiva. Las fechas y espacios solicitados estarán sujetos a verificación de disponibilidad y confirmación por parte de la Coordinación del Centro de Convenciones del Pacífico." }
  } catch {
    return { ok: false, message: "No se pudo enviar la solicitud. Inténtalo de nuevo." }
  }
}
