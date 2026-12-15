import type { ReviewsRepository } from "@/domain/repositories/reviews-repository"

export const REVIEW_DECISIONS = ["approved", "rejected"] as const

export type ReviewDecision = typeof REVIEW_DECISIONS[number]

export class ReviewModerationError extends Error {
  readonly field: "id" | "decision"

  constructor(field: "id" | "decision", message: string) {
    super(message)
    this.name = "ReviewModerationError"
    this.field = field
  }
}

export function isReviewDecision(value: unknown): value is ReviewDecision {
  return REVIEW_DECISIONS.includes(value as ReviewDecision)
}

export async function moderateReview(
  repository: ReviewsRepository,
  id: string,
  decision: ReviewDecision,
): Promise<void> {
  const normalizedId = id.trim()
  if (!normalizedId) {
    throw new ReviewModerationError("id", "La reseña a moderar no existe.")
  }
  if (!isReviewDecision(decision)) {
    throw new ReviewModerationError(
      "decision",
      "La decisión debe ser aprobar o rechazar.",
    )
  }
  await repository.moderate(normalizedId, decision)
}
