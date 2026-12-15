import { nestJson } from "@/infrastructure/api/nest-api-client"
import { eventTypes } from "@/content/public-catalog"
import { submitQuotation } from "./actions"
import { RequestForm } from "./request-form"

type Choice = { id: string; name: string; slug: string }

export async function QuotationForm({ initialSpace }: { initialSpace?: string }) {
  let spaces: Choice[] = []
  let services: Choice[] = []
  let publishedEventTypes: Array<{name:string}> = []
  try { spaces = await nestJson<Choice[]>("spaces") } catch { /* Catálogo todavía no disponible */ }
  try { services = await nestJson<Choice[]>("services") } catch { /* Catálogo todavía no disponible */ }
  try { publishedEventTypes = await nestJson<Array<{name:string}>>("event-types") } catch { /* Catálogo todavía no disponible */ }
  const types = publishedEventTypes.length ? publishedEventTypes.map(({name})=>name) : eventTypes
  const selectedSpace = spaces.find((space) => space.slug === initialSpace)
  return <RequestForm action={submitQuotation} label="Enviar solicitud de cotización" resetOnSuccess>
    <div className="quotation-fields">
      <label>Nombre completo<input name="fullName" autoComplete="name" required maxLength={160} /></label>
      <label>Institución o empresa (opcional)<input name="organization" autoComplete="organization" maxLength={200} /></label>
      <label>Correo electrónico<input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
      <label>Teléfono<input name="phone" autoComplete="tel" type="tel" required maxLength={40} /></label>
      <label>Tipo de evento<select name="eventType" required defaultValue=""><option value="" disabled>Selecciona una tipología</option>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
      <label>Número estimado de participantes<input type="number" name="estimatedAttendees" min={1} max={1000000} /></label>
      <label>Fecha de montaje<input type="date" name="setupDate" /></label>
      <label>Fecha de inicio del evento<input type="date" name="eventDate" /></label>
      <label>Fecha de finalización del evento<input type="date" name="eventEndDate" /></label>
      <label>Fecha de desmontaje<input type="date" name="teardownDate" /></label>
      <label>Horario de montaje (opcional)<input type="time" name="setupTime" /></label>
      <label>Hora de inicio (opcional)<input type="time" name="eventStartTime" /></label>
      <label>Hora de finalización (opcional)<input type="time" name="eventEndTime" /></label>
      <label>Horario de desmontaje (opcional)<input type="time" name="teardownTime" /></label>
    </div>
    <fieldset className="quotation-choice-group"><legend>Espacios requeridos</legend>
      {spaces.length ? <div className="quotation-choice-list">{spaces.map((space) => <label key={space.id}><input type="checkbox" name="spaceIds" value={space.id} defaultChecked={space.id === selectedSpace?.id} /> {space.name}</label>)}</div> : <p className="public-note">Las fichas de espacios están en preparación. Puedes enviar tu solicitud y el equipo revisará contigo las opciones.</p>}
      {initialSpace && !selectedSpace && <p className="public-note">Espacio solicitado: {initialSpace}. Su disponibilidad y denominación serán verificadas por el equipo.</p>}
    </fieldset>
    <fieldset className="quotation-choice-group"><legend>Servicios complementarios (opcional)</legend>
      {services.length ? <div className="quotation-choice-list">{services.map((service) => <label key={service.id}><input type="checkbox" name="serviceIds" value={service.id} /> {service.name}</label>)}</div> : <p className="public-note">El catálogo de servicios se incorporará cuando sea publicado por el Centro.</p>}
    </fieldset>
    <label>Cuéntanos sobre tu evento<textarea name="description" rows={4} maxLength={4000} placeholder="Objetivo, formato u otros detalles" /></label>
    <label>Requerimientos especiales (opcional)<textarea name="specialRequirements" rows={3} maxLength={4000} /></label>
    <label className="quotation-honeypot" aria-hidden="true">Deja este campo vacío<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <input type="hidden" name="idempotencyKey" value="client-generated" />
    <p className="quotation-legal">El envío no constituye una reserva. Las fechas y los espacios están sujetos a verificación de disponibilidad y confirmación.</p>
  </RequestForm>
}
