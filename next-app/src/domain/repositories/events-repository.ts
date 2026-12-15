import type { EventRecord } from "@/domain/entities/event"

export interface EventsRepository {
  listPublished(): Promise<EventRecord[]>
  findPublishedBySlug(slug: string): Promise<EventRecord | null>
}
