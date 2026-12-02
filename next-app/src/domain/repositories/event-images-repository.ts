import type { EventImage } from "@/domain/entities/event"

export interface EventImagesRepository {
  listByEventId(eventId: string): Promise<EventImage[]>
}
