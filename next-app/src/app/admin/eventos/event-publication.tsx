"use client"

import { useState, useTransition } from "react"
import type { EventStatus } from "@/domain/entities/event"
import { changePublication, setEventConfirmation } from "./actions"

export function EventPublication({ eventId, status, hasCover, confirmed = false, eventDate }: {
  eventId: string
  status: EventStatus
  hasCover: boolean
  confirmed?: boolean
  eventDate?: string | null
}) {
  const [pending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>({})
  const [confirmationFeedback, setConfirmationFeedback] = useState<{ error?: string; message?: string }>({})
  const [confirmationPending, setConfirmationPending] = useState(false)
  const published = status === "published"

  function changeStatus() {
    setFeedback({})
    startTransition(async () => {
      try {
        setFeedback(await changePublication(eventId, published ? "hidden" : "published"))
      } catch {
        setFeedback({ error: "No se pudo actualizar la publicación. Inténtalo de nuevo." })
      }
    })
  }

  async function toggleConfirmation() {
    setConfirmationPending(true)
    setConfirmationFeedback({})
    try { setConfirmationFeedback(await setEventConfirmation(eventId, !confirmed)) }
    catch { setConfirmationFeedback({ error: "No se pudo guardar la confirmación." }) }
    finally { setConfirmationPending(false) }
  }

  return (
    <section className="event-admin-gallery event-publication" aria-labelledby="event-publication-heading">
      <h2 id="event-publication-heading">Publicación</h2>
      {!published && !hasCover && (
        <p className="muted" id="event-cover-required">Elige una foto de portada en la galería para publicar.</p>
      )}
      <button type="button" className="btn" onClick={changeStatus}
        aria-describedby={!published && !hasCover ? "event-cover-required" : undefined}
        disabled={pending || (!published && !hasCover)}>
        {pending ? "Guardando…" : published ? "Ocultar evento" : status === "hidden" ? "Volver a publicar" : "Publicar evento"}
      </button>
      {feedback.error && <p className="event-error" role="alert">{feedback.error}</p>}
      {feedback.message && <p role="status">{feedback.message}</p>}
      <div className="event-confirmation-control">
        <p>{confirmed ? "Confirmado para el calendario público." : "Aún no confirmado; no aparecerá en próximos eventos."}</p>
        {!confirmed && !eventDate && <p className="muted">Agrega una fecha antes de confirmarlo públicamente.</p>}
        <button type="button" className="btn btn-secondary" onClick={toggleConfirmation} disabled={confirmationPending || (!confirmed && (!eventDate || status !== "published"))}>
          {confirmationPending ? "Guardando…" : confirmed ? "Retirar confirmación" : "Confirmar fecha"}
        </button>
        {confirmationFeedback.error && <p className="alert-error" role="alert">{confirmationFeedback.error}</p>}
        {confirmationFeedback.message && <p role="status">{confirmationFeedback.message}</p>}
      </div>
    </section>
  )
}
