import type {
  AdminEventsRepository, EventPublicationResult, PublicationStatus,
} from "@/domain/repositories/admin-events-repository"
import { EventInputError } from "./manage-events"

const publicationErrors: Record<Exclude<EventPublicationResult, "updated">, string> = {
  not_found: "El evento ya no existe.",
  incomplete: "Guarda el título, la descripción y el lugar antes de publicar.",
  missing_cover: "Elige una foto de portada antes de publicar.",
  invalid_transition: "El estado del evento cambió. Recarga la página antes de seguir.",
}

export async function changeEventStatus(repository: AdminEventsRepository, id: string, status: PublicationStatus) {
  const result = await repository.changeStatus(id, status)
  if (result !== "updated") throw new EventInputError(publicationErrors[result])
}
