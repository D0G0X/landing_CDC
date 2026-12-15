import type { ReviewRecord, ReviewStatus } from "@/domain/entities/review"

export type { ReviewStatus }

export interface ReviewInput {
  fullName: string
  rating: number
  comment: string
}

export interface ReviewsRepository {
  create(input: ReviewInput): Promise<{ id: string }>
  listByStatus(status: ReviewStatus): Promise<ReviewRecord[]>
  moderate(id: string, status: Exclude<ReviewStatus, "pending">): Promise<void>
  verify?(id: string, note: string): Promise<void>
}
