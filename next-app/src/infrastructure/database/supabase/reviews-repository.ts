import "server-only"
import type { ReviewRecord, ReviewStatus } from "@/domain/entities/review"
import type {
  ReviewInput,
  ReviewsRepository,
} from "@/domain/repositories/reviews-repository"
import { createSupabaseAdminClient, createSupabaseServerClient } from "./client"

type ReviewRow = {
  id: string
  full_name: string
  rating: number
  comment: string
  status: ReviewStatus
  created_at: string
  moderated_at: string | null
}

function mapReview(row: ReviewRow): ReviewRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    rating: row.rating,
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at,
    moderatedAt: row.moderated_at,
  }
}

export class SupabaseReviewsRepository implements ReviewsRepository {
  /** Envío público: el cliente anónimo queda sujeto a RLS (solo-inserta pending). */
  async create(input: ReviewInput): Promise<{ id: string }> {
    const { data, error } = await createSupabaseServerClient()
      .from("reviews")
      .insert({
        full_name: input.fullName,
        rating: input.rating,
        comment: input.comment,
        status: "pending",
      })
      .select("id")
      .single()

    if (error)
      throw new Error(`No se pudo registrar la reseña: ${error.message}`)
    return { id: (data as { id: string }).id }
  }

  /** Operación privilegiada: solo después de requireAdminPage/Action con la clave secreta. */
  async listByStatus(status: ReviewStatus): Promise<ReviewRecord[]> {
    const { data, error } = await createSupabaseAdminClient()
      .from("reviews")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: false })

    if (error)
      throw new Error(`No se pudieron consultar las reseñas: ${error.message}`)
    return (data as ReviewRow[]).map(mapReview)
  }

  /** Operación privilegiada: cambia estado y registra la fecha de moderación. */
  async moderate(
    id: string,
    status: Exclude<ReviewStatus, "pending">,
  ): Promise<void> {
    const { data, error } = await createSupabaseAdminClient()
      .from("reviews")
      .update({ status, moderated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id")

    if (error) throw new Error(`No se pudo moderar la reseña: ${error.message}`)
    if (!data?.length) throw new Error("No se encontró la reseña a moderar.")
  }
}
