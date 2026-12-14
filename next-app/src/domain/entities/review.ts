export type ReviewStatus = "pending" | "approved" | "rejected"

export interface ReviewRecord {
  id: string
  fullName: string
  rating: number
  comment: string
  status: ReviewStatus
  createdAt: string
  moderatedAt: string | null
}
