import type { AdminRole } from "./admin-users-repository"
import type { EventRecord } from "../entities/event"

export type EventDetails = Pick<EventRecord, "title" | "description" | "eventDate" | "startTime" | "endTime" | "location">

export interface AdminEventsRepository {
  listForAdministration(): Promise<EventRecord[]>
  findForAdministration(id: string): Promise<EventRecord | null>
  createDraft(event: EventDetails & { slug: string }): Promise<string>
  updateDetails(id: string, event: EventDetails, role: AdminRole): Promise<boolean>
}
