"use server"
import { readQuotation } from "@/application/quotations/validation"
import { getQuotationsRepository } from "@/infrastructure/container"

export async function submitQuotation(data: FormData) {
  let input
  try { input = readQuotation(data) }
  catch (error) { return { ok: false, message: error instanceof Error ? error.message : "Revisa los datos." } }
  try {
    await getQuotationsRepository().create(input)
    return { ok: true, message: "Solicitud recibida. Nuestro equipo se pondrá en contacto contigo." }
  } catch {
    return { ok: false, message: "No se pudo enviar la solicitud. Inténtalo de nuevo." }
  }
}
