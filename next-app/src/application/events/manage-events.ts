import type { AdminEventsRepository, EventDetails } from "../../domain/repositories/admin-events-repository"
import type { AdminRole } from "../../domain/repositories/admin-users-repository"
import type { EventStatus } from "../../domain/entities/event"

export const defaultEventLocation = "Centro de Convenciones del Pacífico · Manta"

export const eventStatusLabels: Record<EventStatus, string> = {
  draft: "Borrador",
  published: "Publicado",
  hidden: "Oculto",
}

export function canEditEvent(role: AdminRole, status: EventStatus): boolean {
  return role === "admin" || status === "draft"
}

export class EventInputError extends Error {}

function textField(input: FormData, key: string): string {
  const value = input.get(key)
  return typeof value === "string" ? value.trim() : ""
}

function validDate(date: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(date + "T00:00:00Z")
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date
}

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

export function readEventDetails(input: FormData): EventDetails {
  const title = textField(input, "title")
  const description = textField(input, "description")
  const location = textField(input, "location")
  const eventDate = textField(input, "eventDate") || null
  const eventEndDate = textField(input, "eventEndDate") || null
  const startTime = textField(input, "startTime") || null
  const endTime = textField(input, "endTime") || null

  if (!title || !description || !location) {
    throw new EventInputError("Completa el título, la descripción y el lugar.")
  }
  if (eventDate && !validDate(eventDate)) throw new EventInputError("Ingresa una fecha válida.")
  if (eventEndDate && !validDate(eventEndDate)) throw new EventInputError("Ingresa una fecha de finalización válida.")
  if (eventDate && eventEndDate && eventEndDate < eventDate) throw new EventInputError("La fecha de finalización debe ser igual o posterior a la fecha de inicio.")
  if ((startTime && !timePattern.test(startTime)) || (endTime && !timePattern.test(endTime))) {
    throw new EventInputError("Ingresa un horario válido.")
  }
  if (startTime && endTime && endTime <= startTime) {
    throw new EventInputError("La hora de finalización debe ser posterior a la hora de inicio.")
  }

  return { title, description, location, eventDate, eventEndDate, startTime, endTime }
}

export function createDraft(repository: AdminEventsRepository, input: FormData): Promise<string> {
  const details = readEventDetails(input)
  const titleSlug = details.title.normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 72).replace(/^-|-$/g, "")

  return repository.createDraft({
    ...details,
    slug: (titleSlug || "evento") + "-" + crypto.randomUUID().slice(-12),
  })
}

export async function editEvent(repository: AdminEventsRepository, id: string, role: AdminRole, input: FormData) {
  const updated = await repository.updateDetails(id, readEventDetails(input), role)
  if (!updated) throw new EventInputError("El evento ya no está disponible para edición. Recarga la página.")
}
