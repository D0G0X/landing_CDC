export type ReviewStatus = "pending" | "approved" | "rejected"
export type ReviewVerificationStatus = "unverified" | "verified"

export interface ReviewRecord {
  id: string
  fullName: string
  rating: number
  comment: string
  status: ReviewStatus
  verificationStatus: ReviewVerificationStatus
  verificationNote?: string | null
  createdAt: string
  moderatedAt: string | null
}
