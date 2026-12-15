"use client"

import { useState, useTransition, type FormEvent } from "react"
import type { EventRecord } from "@/domain/entities/event"
import { defaultEventLocation } from "@/application/events/manage-events"
import { saveEvent } from "./actions"

export function EventForm({ event, editable = true }: { event?: EventRecord; editable?: boolean }) {
  const [pending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>({})

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const input = new FormData(e.currentTarget)
    setFeedback({})
    startTransition(async () => {
      setFeedback(await saveEvent(event?.id ?? null, input))
    })
  }

  return (
    <form className="event-admin-form" onSubmit={submit}>
      <fieldset disabled={!editable || pending}>
        <label>Título<input name="title" defaultValue={event?.title} required /></label>
        <label>Descripción<textarea name="description" rows={5} defaultValue={event?.description} required /></label>
        <label>Lugar<input name="location" defaultValue={event?.location ?? defaultEventLocation} required /></label>
        <div className="event-admin-schedule">
          <label>Fecha<input name="eventDate" type="date" defaultValue={event?.eventDate ?? ""} /></label>
          <label>Fecha de finalización<input name="eventEndDate" type="date" defaultValue={event?.eventEndDate ?? ""} /></label>
          <label>Hora de inicio<input name="startTime" type="time" defaultValue={event?.startTime?.slice(0, 5) ?? ""} /></label>
          <label>Hora de finalización<input name="endTime" type="time" defaultValue={event?.endTime?.slice(0, 5) ?? ""} /></label>
        </div>
        {editable && <button className="btn" type="submit">{pending ? "Guardando…" : event ? "Guardar cambios" : "Crear borrador"}</button>}
      </fieldset>
      {feedback.error && <p className="event-error" role="alert">{feedback.error}</p>}
      {feedback.message && <p role="status">{feedback.message}</p>}
    </form>
  )
}
