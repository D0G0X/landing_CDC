export type ReviewStatus = "pending" | "approved" | "rejected"

export interface ReviewInput {
  fullName: string
  rating: number
  comment: string
}

export interface ReviewsRepository {
  create(input: ReviewInput): Promise<{ id: string }>
}
