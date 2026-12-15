import type { EventsRepository } from "@/domain/repositories/events-repository"

export function listPublishedEvents(repository: EventsRepository) {
  return repository.listPublished()
}
