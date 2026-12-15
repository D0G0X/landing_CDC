import { useCallback, useEffect, useState, type FormEvent } from "react"
const REVIEW_NAME_MAX = 100
const REVIEW_COMMENT_MAX = 2000

type ReviewSubmission = { fullName: string; rating: number; comment: string }
type SubmitReview = (input: ReviewSubmission, options?: { honeypot?: string }) => Promise<void>

type SubmitStatus = "idle" | "submitting" | "success"

function initialsOf(fullName: string): string {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "•"
  )
}

export function ReviewFormModal({ onClose, submitReview }: { onClose: () => void; submitReview: SubmitReview }) {
  const [fullName, setFullName] = useState("")
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const handleClose = useCallback(() => onClose(), [onClose])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", closeOnEscape)
    }
  }, [handleClose])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "submitting") return

    setStatus("submitting")
    setErrorMessage("")

    const submission: ReviewSubmission = { fullName, rating, comment }
    try {
      await submitReview(submission, { honeypot })
      setStatus("success")
    } catch (error) {
      setStatus("idle")
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo enviar tu reseña. Inténtalo de nuevo.",
      )
    }
  }

  return (
    <div
      className="event-modal-backdrop review-modal-backdrop"
      onClick={handleClose}
    >
      <section
        className="event-modal review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="event-modal-header">
          <div>
            <p className="eyebrow">Tu historia · Reseña</p>
            <h2 id="review-modal-title">Deja tu reseña</h2>
            <p>
              Cuéntanos cómo viviste tu evento en el Centro de Convenciones.
              Será publicada después de una breve revisión.
            </p>
          </div>
          <button
            type="button"
            className="event-modal-close"
            aria-label="Cerrar formulario de reseña"
            onClick={handleClose}
          >
            ×
          </button>
        </header>

        {status === "success" ? (
          <div className="review-form-success">
            <span className="review-success-mark" aria-hidden="true">
              {initialsOf(fullName)}
            </span>
            <h3>Gracias por contarnos.</h3>
            <p>
              Tu reseña fue recibida y aparecerá en el sitio una vez que el
              equipo del Centro de Convenciones del Pacífico la revise.
            </p>
            <button
              type="button"
              className="review-submit-btn"
              onClick={handleClose}
            >
              Cerrar
            </button>
          </div>
        ) : (
          <form className="review-form" onSubmit={handleSubmit} noValidate>
            <label className="review-field">
              <span>Tu nombre</span>
              <input
                type="text"
                name="fullName"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={REVIEW_NAME_MAX}
                placeholder="Nombre y apellido"
                autoComplete="name"
                required
              />
            </label>

            <fieldset className="review-field review-rating-field">
              <legend>Calificación</legend>
              <div
                className="star-picker"
                role="radiogroup"
                aria-label="Calificación de 1 a 5"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} de 5 estrellas`}
                    className={value <= rating ? "is-active" : ""}
                    onClick={() => setRating(value)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="review-field">
              <span>Tu comentario</span>
              <textarea
                name="comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={REVIEW_COMMENT_MAX}
                rows={5}
                placeholder="El espacio, la atención, lo que hizo especial tu encuentro…"
                required
              />
              <small>
                {comment.length}/{REVIEW_COMMENT_MAX}
              </small>
            </label>

            <div className="review-honeypot" aria-hidden="true">
              <label>
                No completar
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </div>

            {errorMessage && (
              <p className="review-form-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="review-submit-btn"
              disabled={status === "submitting"}
            >
              {status === "submitting" ? "Enviando…" : "Enviar reseña"}
            </button>
            <p className="review-form-note">
              Solo se publica después de la revisión del equipo. No compartimos
              tu correo.
            </p>
          </form>
        )}
      </section>
    </div>
  )
}
