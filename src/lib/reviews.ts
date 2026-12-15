import { getSupabase } from "./supabase"

export interface PublicReview {
  id: string
  fullName: string
  rating: number
  comment: string
  createdAt: string
}

export interface ReviewSubmission {
  fullName: string
  rating: number
  comment: string
}

export const REVIEW_NAME_MAX = 100
export const REVIEW_COMMENT_MAX = 2000

export class ReviewFormError extends Error {
  readonly field: "fullName" | "rating" | "comment" | "network"

  constructor(
    field: "fullName" | "rating" | "comment" | "network",
    message: string,
  ) {
    super(message)
    this.name = "ReviewFormError"
    this.field = field
  }
}

type ReviewRow = {
  id: string
  full_name: string
  rating: number
  comment: string
  created_at: string
}

function mapReview(row: ReviewRow): PublicReview {
  return {
    id: row.id,
    fullName: row.full_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  }
}

export function validateReviewInput(input: ReviewSubmission): ReviewSubmission {
  const fullName = input.fullName.trim()
  if (!fullName)
    throw new ReviewFormError(
      "fullName",
      "Escribe tu nombre para publicar la reseña.",
    )
  if (fullName.length > REVIEW_NAME_MAX) {
    throw new ReviewFormError(
      "fullName",
      `El nombre no puede superar ${REVIEW_NAME_MAX} caracteres.`,
    )
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new ReviewFormError(
      "rating",
      "Selecciona una calificación de 1 a 5 estrellas.",
    )
  }

  const comment = input.comment.trim()
  if (!comment)
    throw new ReviewFormError(
      "comment",
      "Cuéntanos brevemente cómo fue tu experiencia.",
    )
  if (comment.length > REVIEW_COMMENT_MAX) {
    throw new ReviewFormError(
      "comment",
      `El comentario no puede superar ${REVIEW_COMMENT_MAX} caracteres.`,
    )
  }

  return { fullName, rating: input.rating, comment }
}

export async function fetchApprovedReviews(): Promise<PublicReview[]> {
  const { data, error } = await getSupabase()
    .from("reviews")
    .select("id, full_name, rating, comment, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(24)

  if (error)
    throw new Error(`No se pudieron consultar las reseñas: ${error.message}`)
  return ((data ?? []) as ReviewRow[]).map(mapReview)
}

export async function submitReview(
  input: ReviewSubmission,
  options: { honeypot?: string } = {},
): Promise<void> {
  if (options.honeypot?.trim()) return

  const valid = validateReviewInput(input)

  const { error } = await getSupabase().from("reviews").insert({
    full_name: valid.fullName,
    rating: valid.rating,
    comment: valid.comment,
    status: "pending",
  })

  if (error) {
    if (error.code === "23514" || error.code === "23505") {
      throw new ReviewFormError(
        "comment",
        "Revisa los datos de tu reseña e inténtalo de nuevo.",
      )
    }
    throw new ReviewFormError(
      "network",
      "No se pudo enviar tu reseña en este momento. Inténtalo de nuevo en unos minutos.",
    )
  }
}
