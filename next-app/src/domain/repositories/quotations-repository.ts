export type QuotationStatus = "received" | "reviewing" | "quoted" | "accepted" | "rejected" | "closed"

export interface QuotationInput {
  fullName: string
  email: string
  phone: string
  organization?: string
  eventType: string
  eventDate?: string
  eventEndDate?: string
  setupDate?: string
  teardownDate?: string
  setupTime?: string
  eventStartTime?: string
  eventEndTime?: string
  teardownTime?: string
  estimatedAttendees?: number
  description: string
  specialRequirements?: string
  spaceIds: string[]
  serviceIds: string[]
  idempotencyKey: string
}

export interface QuotationsRepository {
  create(input: QuotationInput): Promise<{ id: string; trackingReference: string }>
}

export interface Quotation extends Omit<QuotationInput, "organization" | "eventDate" | "eventEndDate" | "setupDate" | "teardownDate" | "estimatedAttendees" | "spaceIds" | "serviceIds" | "idempotencyKey" | "specialRequirements"> {
  id: string
  organization: string | null
  eventDate: string | null
  eventEndDate?: string | null
  setupDate?: string | null
  teardownDate?: string | null
  estimatedAttendees: number | null
  trackingReference?: string
  spaceIds?: string[]
  serviceIds?: string[]
  specialRequirements?: string | null
  requestedSpaces?: Array<{ spaceId: string; space?: { name: string | null } | null }>
  requestedServices?: Array<{ serviceId: string; service?: { name: string | null } | null }>
  status: QuotationStatus
  adminNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminQuotationsRepository extends QuotationsRepository {
  list(page: number, limit: number, status?: QuotationStatus): Promise<{ items: Quotation[], total: number }>
  update(id: string, version: string, status: QuotationStatus, notes: string): Promise<boolean>
}
