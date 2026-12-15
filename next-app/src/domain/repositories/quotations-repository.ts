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
