"use client"

import { useState, useTransition } from "react"
import type { EventStatus } from "@/domain/entities/event"
import { changePublication } from "./actions"

export function EventPublication({ eventId, status, hasCover }: {
  eventId: string
  status: EventStatus
  hasCover: boolean
}) {
  const [pending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>({})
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
    </section>
  )
}
