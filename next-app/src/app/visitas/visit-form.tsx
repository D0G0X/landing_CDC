import { visitTypes } from "@/content/public-catalog"
import { RequestForm } from "../cotizaciones/request-form"
import { submitVisit } from "./actions"

export function VisitRequestForm() {
  return <RequestForm action={submitVisit} label="Solicitar visita" resetOnSuccess>
    <div className="quotation-fields">
      <label>Nombre completo<input name="fullName" required autoComplete="name" maxLength={160}/></label>
      <label>Institución o empresa<input name="organization" autoComplete="organization" maxLength={200}/></label>
      <label>Correo electrónico<input name="email" type="email" required autoComplete="email" maxLength={254}/></label>
      <label>Teléfono<input name="phone" type="tel" required autoComplete="tel" maxLength={40}/></label>
      <label>Tipo de visita<select name="visitType" required defaultValue=""><option value="" disabled>Selecciona una opción</option>{visitTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></label>
      <label>Fecha preferida<input name="preferredDate" type="date"/></label>
      <label>Número estimado de visitantes<input name="estimatedVisitors" type="number" min={1} max={1000}/></label>
    </div>
    <label>Observaciones<textarea name="notes" rows={3} maxLength={2000}/></label>
    <label className="quotation-honeypot" aria-hidden="true">Deja este campo vacío<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <input type="hidden" name="idempotencyKey" value="client-generated"/>
  </RequestForm>
}
