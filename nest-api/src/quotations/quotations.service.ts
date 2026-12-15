import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { createHash } from "node:crypto"
import { SupabaseService } from "../supabase/supabase.service"

const STATUSES = ["received", "reviewing", "quoted", "accepted", "rejected", "closed"]

@Injectable()
export class QuotationsService {
  constructor(private readonly supabase: SupabaseService) {}
  async create(input: any) {
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : ""
    const email = typeof input.email === "string" ? input.email.trim() : ""
    const phone = typeof input.phone === "string" ? input.phone.trim() : ""
    const eventType = typeof input.eventType === "string" ? input.eventType.trim() : ""
    const description = typeof input.description === "string" ? input.description.trim() : ""
    const specialRequirements = typeof input.specialRequirements === "string" ? input.specialRequirements.trim() : ""
    if (!fullName || fullName.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      !/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6 || phone.length > 40 ||
      !eventType || eventType.length > 120 || description.length > 4000 || specialRequirements.length > 4000 || (input.organization && (typeof input.organization !== "string" || input.organization.trim().length > 200)))
      throw new BadRequestException("Revisa los datos del formulario de cotización.")
    const dateKeys = ["setupDate", "eventDate", "eventEndDate", "teardownDate"]
    const dates: Record<string, string | null> = {}
    for (const key of dateKeys) {
      const value = input[key] == null || input[key] === "" ? null : input[key]
      const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : null
      if (value !== null && (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date?.valueOf()) || date?.toISOString().slice(0, 10) !== value)) throw new BadRequestException("Las fechas del evento no son válidas.")
      dates[key] = value
    }
    const endOfEvent = dates.eventEndDate ?? dates.eventDate
    if ((dates.setupDate && dates.eventDate && dates.setupDate > dates.eventDate) || (dates.eventEndDate && dates.eventDate && dates.eventEndDate < dates.eventDate) ||
      (dates.teardownDate && endOfEvent && dates.teardownDate < endOfEvent)) throw new BadRequestException("Las fechas deben respetar el orden de montaje, evento y desmontaje.")
    const timeKeys = ["setupTime", "eventStartTime", "eventEndTime", "teardownTime"]
    for (const key of timeKeys) if (input[key] != null && input[key] !== "" && (typeof input[key] !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input[key]))) throw new BadRequestException("Uno de los horarios no es válido.")
    const attendees = input.estimatedAttendees == null || input.estimatedAttendees === "" ? null : Number(input.estimatedAttendees)
    if (attendees !== null && (!Number.isInteger(attendees) || attendees < 1 || attendees > 1000000)) throw new BadRequestException("El número de asistentes no es válido.")
    const validIds = (value: unknown) => Array.isArray(value) && value.length <= 30 && value.every((id) => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
    if (!validIds(input.spaceIds ?? []) || !validIds(input.serviceIds ?? [])) throw new BadRequestException("Los espacios o servicios seleccionados no son válidos.")
    if (typeof input.idempotencyKey !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(input.idempotencyKey)) throw new BadRequestException("No se pudo validar el envío. Recarga el formulario.")
    const { data, error } = await this.supabase.db.rpc("create_quotation_request", { p_payload: {
      fullName, email, phone, organization: input.organization?.trim() || "", eventType,
      eventDate: dates.eventDate, eventEndDate: dates.eventEndDate, setupDate: dates.setupDate, teardownDate: dates.teardownDate,
      setupTime: input.setupTime || "", eventStartTime: input.eventStartTime || "", eventEndTime: input.eventEndTime || "", teardownTime: input.teardownTime || "",
      estimatedAttendees: attendees, description, specialRequirements, spaceIds: input.spaceIds ?? [], serviceIds: input.serviceIds ?? [], idempotencyKey: input.idempotencyKey,
      emailHash: createHash("sha256").update(email.toLowerCase()).digest("hex"),
    } })
    if (error) throw error
    return data as { id: string; trackingReference: string }
  }
  async list(page = 1, limit = 20, status?: string) {
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Paginación no válida.")
    if (status && !STATUSES.includes(status)) throw new BadRequestException("Estado no válido.")
    let query = this.supabase.db.from("quotations").select("id,fullName:full_name,email,phone,organization,eventType:event_type,eventDate:event_date,eventEndDate:event_end_date,setupDate:setup_date,teardownDate:teardown_date,setupTime:setup_time,eventStartTime:event_start_time,eventEndTime:event_end_time,teardownTime:teardown_time,estimatedAttendees:estimated_attendees,description,specialRequirements:special_requirements,trackingReference:tracking_reference,status,adminNotes:admin_notes,updatedAt:updated_at,createdAt:created_at,requestedSpaces:quotation_spaces(spaceId:space_id,space:spaces(name)),requestedServices:quotation_services(serviceId:service_id,service:services(name))", { count: "exact" })
    if (status) query = query.eq("status", status)
    const { data, count, error } = await query.order("created_at", { ascending: false }).order("id").range((page - 1) * limit, page * limit - 1)
    if (error) throw error
    return { items: data ?? [], total: count ?? 0 }
  }
  async update(id: string, version: string, status: string, notes: string) {
    if (!STATUSES.includes(status) || typeof notes !== "string" || notes.length > 4000) throw new BadRequestException("Estado o notas no válidos.")
    const { data, error } = await this.supabase.db.rpc("update_quotation_workflow", { p_id: id, p_expected_updated_at: version, p_status: status, p_notes: notes, p_changed_by: "admin" })
    if (error) throw error
    if (!data) throw new NotFoundException("La cotización cambió o ya no existe.")
    return { ok: true }
  }
}
