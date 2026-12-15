"use client"
import { useRef, useState, useTransition, type ReactNode } from "react"
import "./quotations.css"

type Result = { ok: boolean, message: string, trackingReference?: string }

export function RequestForm({ action, label, resetOnSuccess, children }: {
  action: (data: FormData) => Promise<Result>
  label: string
  resetOnSuccess?: boolean
  children: ReactNode
}) {
  const [pending, start] = useTransition()
  const [result, setResult] = useState<Result>()
  const submissionKey = useRef<string | null>(null)
  return <form className="quotation-form" onSubmit={event => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (name: string) => String(data.get(name) ?? "")
    const eventDate = value("eventDate")
    const eventEndDate = value("eventEndDate")
    const setupDate = value("setupDate")
    const teardownDate = value("teardownDate")
    const endDate = eventEndDate || eventDate
    if ((setupDate && eventDate && setupDate > eventDate) || (eventEndDate && eventDate && eventEndDate < eventDate) || (teardownDate && endDate && teardownDate < endDate)) {
      setResult({ ok: false, message: "Ordena las fechas: montaje, inicio, finalización y desmontaje." })
      return
    }
    const eventStartTime = value("eventStartTime")
    const eventEndTime = value("eventEndTime")
    if (eventDate && eventDate === eventEndDate && eventStartTime && eventEndTime && eventEndTime <= eventStartTime) {
      setResult({ ok: false, message: "La hora de finalización debe ser posterior a la hora de inicio." })
      return
    }
    if (form.querySelector('[name="idempotencyKey"]')) {
      submissionKey.current ??= crypto.randomUUID()
      data.set("idempotencyKey", submissionKey.current)
    }
    setResult(undefined)
    start(async () => {
      try {
        const response = await action(data)
        setResult(response)
        if (response.ok && resetOnSuccess) { form.reset(); submissionKey.current = null }
      } catch {
        setResult({ ok: false, message: "No se pudo completar la operación. Comprueba la conexión y vuelve a intentarlo." })
      }
    })
  }}>
    <fieldset disabled={pending}>{children}
      <button className="btn" type="submit">{pending ? "Procesando…" : label}</button>
    </fieldset>
    <p role="status" className={result?.ok === false ? "quotation-error" : undefined}>{result?.message}{result?.trackingReference && <><br/><strong>Referencia de seguimiento: {result.trackingReference}</strong></>}</p>
  </form>
}
