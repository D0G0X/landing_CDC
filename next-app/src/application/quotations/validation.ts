import type { QuotationInput, QuotationStatus } from "../../domain/repositories/quotations-repository"

export const statuses = {
  received: "Recibida", reviewing: "En revisión", quoted: "Cotizada",
  accepted: "Aceptada", rejected: "Rechazada", closed: "Cerrada",
} satisfies Record<QuotationStatus, string>

export function isStatus(value: unknown): value is QuotationStatus {
  return typeof value === "string" && Object.hasOwn(statuses, value)
}

export function readQuotation(data: FormData): QuotationInput {
  function field(name: string, label: string, max: number, optional = false) {
    const raw = data.get(name)
    const value = typeof raw === "string" ? raw.trim() : ""
    if ((!optional && !value) || value.length > max) throw new Error("Revisa el campo " + label + ".")
    return value
  }
  const fullName = field("fullName", "nombre", 160)
  const email = field("email", "correo", 254)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Escribe un correo válido.")
  const phone = field("phone", "teléfono", 40)
  if (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6) throw new Error("Revisa el teléfono de contacto.")
  const eventDate = field("eventDate", "fecha", 10, true)
  const eventEndDate = field("eventEndDate", "fecha de finalización", 10, true)
  const setupDate = field("setupDate", "fecha de montaje", 10, true)
  const teardownDate = field("teardownDate", "fecha de desmontaje", 10, true)
  const dates = [eventDate, eventEndDate, setupDate, teardownDate]
  for (const value of dates) if (value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value || value.startsWith("0000"))) throw new Error("Revisa las fechas del evento.")
  if ((setupDate && eventDate && setupDate > eventDate) || (eventEndDate && eventDate && eventEndDate < eventDate) ||
    (teardownDate && (eventEndDate || eventDate) && teardownDate < (eventEndDate || eventDate))) throw new Error("Las fechas deben respetar el orden de montaje, evento y desmontaje.")
  const time = (name: string, label: string) => { const value = field(name, label, 5, true); if (value && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error(`Revisa el horario de ${label}.`); return value || undefined }
  const count = field("estimatedAttendees", "asistentes", 10, true)
  if (count && (!/^\d+$/.test(count) || Number(count) < 1 || Number(count) > 2147483647)) throw new Error("Escribe una cantidad válida de asistentes.")
  const readIds = (name: string, label: string) => {
    const values = data.getAll(name).filter((value): value is string => typeof value === "string" && value !== "")
    if (values.length > 30 || values.some((id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) throw new Error(`Revisa la selección de ${label}.`)
    return [...new Set(values)]
  }
  const idempotencyKey = field("idempotencyKey", "referencia de envío", 80)
  if (!/^[a-zA-Z0-9_-]+$/.test(idempotencyKey)) throw new Error("No se pudo validar el envío. Recarga la página e inténtalo de nuevo.")
  return {
    fullName, email, phone, organization: field("organization", "organización", 200, true) || undefined,
    eventType: field("eventType", "tipo de evento", 120), eventDate: eventDate || undefined,
    eventEndDate: eventEndDate || undefined, setupDate: setupDate || undefined, teardownDate: teardownDate || undefined,
    setupTime: time("setupTime", "montaje"), eventStartTime: time("eventStartTime", "inicio"),
    eventEndTime: time("eventEndTime", "finalización"), teardownTime: time("teardownTime", "desmontaje"),
    estimatedAttendees: count ? Number(count) : undefined, description: field("description", "descripción", 4000, true),
    specialRequirements: field("specialRequirements", "requerimientos especiales", 4000, true),
    spaceIds: readIds("spaceIds", "espacios"), serviceIds: readIds("serviceIds", "servicios"), idempotencyKey,
  }
}
