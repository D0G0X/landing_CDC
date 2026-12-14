import type { ReviewStatus } from "@/domain/entities/review"
import type { ReviewsRepository } from "@/domain/repositories/reviews-repository"

export function listReviewsByStatus(
  repository: ReviewsRepository,
  status: ReviewStatus,
) {
  return repository.listByStatus(status)
}
