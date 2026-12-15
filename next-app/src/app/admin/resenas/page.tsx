import Link from "next/link"
import { listReviewsByStatus } from "@/application/reviews/list-reviews"
import type { ReviewRecord, ReviewStatus } from "@/domain/entities/review"
import { getReviewsRepository } from "@/infrastructure/container"
import { requireAdminPage } from "@/lib/admin-guard"
import { approveReview, rejectReview, verifyReview } from "./actions"

export const dynamic = "force-dynamic"

const TABS: ReadonlyArray<{ status: ReviewStatus; label: string }> = [
  { status: "pending", label: "Pendientes" },
  { status: "approved", label: "Aprobadas" },
  { status: "rejected", label: "Rechazadas" },
]

const STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: "Pendiente",
  approved: "Publicada",
  rejected: "Rechazada",
}

const EMPTY_LABEL: Record<ReviewStatus, string> = {
  pending: "No hay reseñas pendientes de revisión.",
  approved: "Aún no hay reseñas publicadas.",
  rejected: "No hay reseñas rechazadas.",
}

function formatStars(rating: number): string {
  const safeRating = Math.min(5, Math.max(0, Math.round(rating)))
  return "★".repeat(safeRating) + "☆".repeat(5 - safeRating)
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-EC", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Guayaquil",
  })
}

function isReviewStatus(value: string | undefined): value is ReviewStatus {
  return TABS.some((tab) => tab.status === value)
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; error?: string }>
}) {
  await requireAdminPage()

  const params = await searchParams
  const status: ReviewStatus = isReviewStatus(params.estado)
    ? params.estado
    : "pending"

  let reviews: ReviewRecord[] = []
  let loadFailed = false
  try {
    reviews = await listReviewsByStatus(getReviewsRepository(), status)
  } catch {
    loadFailed = true
  }

  return (
    <>
      <section className="admin-hero">
        <p className="eyebrow eyebrow-dash">
          03 · Alan · Moderación de reseñas
        </p>
        <h1 className="admin-heading">
          Reseñas <em>del público.</em>
        </h1>
        <p className="lead">
          Las reseñas llegan desde la landing en estado{" "}
          <strong>pendiente</strong>. Aprueba las que quieras publicar en el
          sitio y rechaza las que no corresponda; puedes cambiar de decisión en
          cualquier momento.
        </p>
      </section>

      <section className="section">
        <p className="eyebrow eyebrow-dash">Cola de moderación</p>
        <div className="review-tabs" aria-label="Estado de las reseñas">
          {TABS.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/resenas?estado=${tab.status}`}
              className={`review-tab${
                tab.status === status ? " is-active" : ""
              }`}
              aria-current={tab.status === status ? "page" : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {params.error && (
          <p className="alert-error" role="alert">
            {params.error}
          </p>
        )}

        {loadFailed ? (
          <p className="empty">
            No se pudieron cargar las reseñas. Revisa la conexión y las
            políticas RLS de Supabase.
          </p>
        ) : reviews.length === 0 ? (
          <p className="empty">{EMPTY_LABEL[status]}</p>
        ) : (
          <div className="review-admin-list">
            {reviews.map((review) => (
              <article className="review-admin-card" key={review.id}>
                <header className="review-admin-top">
                  <div>
                    <span
                      className="review-stars"
                      aria-label={`Calificación: ${review.rating} de 5`}
                    >
                      {formatStars(review.rating)}
                    </span>
                    <h3>{review.fullName}</h3>
                  </div>
                  <span
                    className={`review-status review-status-${review.status}`}
                  >
                    {STATUS_LABEL[review.status]}
                  </span>
                  <span className={`review-status ${review.verificationStatus === "verified" ? "review-status-approved" : "review-status-pending"}`}>
                    {review.verificationStatus === "verified" ? "Procedencia verificada" : "Procedencia sin verificar"}
                  </span>
                </header>

                <p className="review-comment">“{review.comment}”</p>

                <footer className="review-admin-bottom">
                  <span>Enviada: {formatDateTime(review.createdAt)}</span>
                  {review.moderatedAt && (
                    <span>Moderada: {formatDateTime(review.moderatedAt)}</span>
                  )}
                  <div className="review-actions">
                    {review.status !== "approved" && (
                      <form action={approveReview}>
                        <input type="hidden" name="id" value={review.id} />
                        <input type="hidden" name="from" value={status} />
                        <button
                          className="btn btn-review-approve"
                          type="submit"
                        >
                          Aprobar
                        </button>
                      </form>
                    )}
                    {review.status !== "rejected" && (
                      <form action={rejectReview}>
                        <input type="hidden" name="id" value={review.id} />
                        <input type="hidden" name="from" value={status} />
                        <button className="btn btn-review-reject" type="submit">
                          Rechazar
                        </button>
                      </form>
                    )}
                  </div>
                </footer>
                {review.verificationStatus !== "verified" && <form className="review-verification-form" action={verifyReview}>
                  <input type="hidden" name="id" value={review.id} />
                  <input type="hidden" name="from" value={status} />
                  <label>Referencia del procedimiento de verificación<input name="verificationNote" required minLength={10} maxLength={1000} placeholder="Cómo se confirmó que esta persona asistió al evento" /></label>
                  <button className="btn btn-secondary" type="submit">Marcar procedencia verificada</button>
                </form>}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
