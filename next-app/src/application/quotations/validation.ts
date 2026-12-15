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
  if (eventDate && (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || !Number.isFinite(Date.parse(eventDate)) ||
    new Date(eventDate).toISOString().slice(0, 10) !== eventDate || eventDate.startsWith("0000"))) throw new Error("Revisa la fecha del evento.")
  const count = field("estimatedAttendees", "asistentes", 10, true)
  if (count && (!/^\d+$/.test(count) || Number(count) < 1 || Number(count) > 2147483647)) throw new Error("Escribe una cantidad válida de asistentes.")
  return {
    fullName, email, phone, organization: field("organization", "organización", 200, true) || undefined,
    eventType: field("eventType", "tipo de evento", 120), eventDate: eventDate || undefined,
    estimatedAttendees: count ? Number(count) : undefined, description: field("description", "descripción", 4000),
  }
}
