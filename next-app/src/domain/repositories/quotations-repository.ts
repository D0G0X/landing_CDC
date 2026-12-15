export type QuotationStatus = "received" | "reviewing" | "quoted" | "accepted" | "rejected" | "closed"

export interface QuotationInput {
  fullName: string
  email: string
  phone: string
  organization?: string
  eventType: string
  eventDate?: string
  estimatedAttendees?: number
  description: string
}

export interface QuotationsRepository {
  create(input: QuotationInput): Promise<{ id: string }>
}

export interface Quotation extends Omit<QuotationInput, "organization" | "eventDate" | "estimatedAttendees"> {
  id: string
  organization: string | null
  eventDate: string | null
  estimatedAttendees: number | null
  status: QuotationStatus
  adminNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminQuotationsRepository extends QuotationsRepository {
  list(page: number, limit: number, status?: QuotationStatus): Promise<{ items: Quotation[], total: number }>
  update(id: string, version: string, status: QuotationStatus, notes: string): Promise<boolean>
}
