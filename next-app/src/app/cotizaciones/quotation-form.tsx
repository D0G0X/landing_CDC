import { submitQuotation } from "./actions"
import { RequestForm } from "./request-form"

export function QuotationForm() {
  return <RequestForm action={submitQuotation} label="Solicitar cotización" resetOnSuccess>
    <div className="quotation-fields">
      <label>Nombre completo<input name="fullName" autoComplete="name" required maxLength={160} /></label>
      <label>Correo electrónico<input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
      <label>Teléfono<input name="phone" autoComplete="tel" type="tel" required maxLength={40} /></label>
      <label>Organización (opcional)<input name="organization" autoComplete="organization" maxLength={200} /></label>
      <label>Tipo de evento<input name="eventType" placeholder="Por ejemplo, congreso" required maxLength={120} /></label>
      <label>Fecha tentativa (opcional)<input type="date" name="eventDate" /></label>
      <label>Asistentes estimados (opcional)<input type="number" name="estimatedAttendees" min={1} max={2147483647} /></label>
    </div>
    <label>Descripción del evento<textarea name="description" rows={4} required maxLength={4000} /></label>
  </RequestForm>
}
