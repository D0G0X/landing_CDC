"use client"
import { useState, useTransition, type ReactNode } from "react"
import "./quotations.css"

type Result = { ok: boolean, message: string }

export function RequestForm({ action, label, resetOnSuccess, children }: {
  action: (data: FormData) => Promise<Result>
  label: string
  resetOnSuccess?: boolean
  children: ReactNode
}) {
  const [pending, start] = useTransition()
  const [result, setResult] = useState<Result>()
  return <form className="quotation-form" onSubmit={event => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setResult(undefined)
    start(async () => {
      try {
        const response = await action(data)
        setResult(response)
        if (response.ok && resetOnSuccess) form.reset()
      } catch {
        setResult({ ok: false, message: "No se pudo completar la operación. Comprueba la conexión y vuelve a intentarlo." })
      }
    })
  }}>
    <fieldset disabled={pending}>{children}
      <button className="btn" type="submit">{pending ? "Procesando…" : label}</button>
    </fieldset>
    <p role="status" className={result?.ok === false ? "quotation-error" : undefined}>{result?.message}</p>
  </form>
}
