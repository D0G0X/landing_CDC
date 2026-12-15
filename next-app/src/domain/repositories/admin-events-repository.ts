import type { AdminRole } from "./admin-users-repository"
import type { EventRecord, EventStatus } from "../entities/event"

export type EventDetails = Pick<EventRecord, "title" | "description" | "eventDate" | "eventEndDate" | "startTime" | "endTime" | "location">

export type PublicationStatus = Extract<EventStatus, "published" | "hidden">
export type EventPublicationResult = "updated" | "not_found" | "missing_cover" | "incomplete" | "invalid_transition"

export interface AdminEventsRepository {
  changeStatus(id: string, status: PublicationStatus): Promise<EventPublicationResult>
  listForAdministration(): Promise<EventRecord[]>
  findForAdministration(id: string): Promise<EventRecord | null>
  createDraft(event: EventDetails & { slug: string }): Promise<string>
  updateDetails(id: string, event: EventDetails, role: AdminRole): Promise<boolean>
  setConfirmation(id: string, confirmed: boolean): Promise<void>
}
