import type {
  ReviewInput,
  ReviewsRepository,
} from "@/domain/repositories/reviews-repository"

export const REVIEW_NAME_MAX = 100
export const REVIEW_COMMENT_MAX = 2000

export class ReviewValidationError extends Error {
  readonly field: "fullName" | "rating" | "comment"

  constructor(field: "fullName" | "rating" | "comment", message: string) {
    super(message)
    this.name = "ReviewValidationError"
    this.field = field
  }
}

export function validateReviewInput(input: ReviewInput): ReviewInput {
  const fullName = input.fullName.trim()
  if (!fullName) {
    throw new ReviewValidationError("fullName", "El nombre es obligatorio.")
  }
  if (fullName.length > REVIEW_NAME_MAX) {
    throw new ReviewValidationError(
      "fullName",
      `El nombre no puede superar ${REVIEW_NAME_MAX} caracteres.`,
    )
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new ReviewValidationError(
      "rating",
      "La calificación debe ser un número entero de 1 a 5.",
    )
  }

  const comment = input.comment.trim()
  if (!comment) {
    throw new ReviewValidationError("comment", "El comentario es obligatorio.")
  }
  if (comment.length > REVIEW_COMMENT_MAX) {
    throw new ReviewValidationError(
      "comment",
      `El comentario no puede superar ${REVIEW_COMMENT_MAX} caracteres.`,
    )
  }

  return { fullName, rating: input.rating, comment }
}

export async function submitReview(
  repository: ReviewsRepository,
  input: ReviewInput,
): Promise<{ id: string }> {
  return repository.create(validateReviewInput(input))
}
