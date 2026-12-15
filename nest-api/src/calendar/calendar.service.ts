import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { SupabaseService } from "../supabase/supabase.service"

const TYPES = ["event", "reservation", "setup", "teardown", "block", "maintenance", "other"] as const

@Injectable()
export class CalendarService {
  constructor(private readonly supabase: SupabaseService) {}

  async list(spaceId?: string, from?: string, to?: string) {
    if (spaceId && !/^[0-9a-f-]{36}$/i.test(spaceId)) throw new BadRequestException("Espacio no válido.")
    const validDate = (value?: string) => !value || (Number.isFinite(Date.parse(value)) && !Number.isNaN(Date.parse(value)))
    if (!validDate(from) || !validDate(to) || (from && to && from >= to)) throw new BadRequestException("Rango de fechas no válido.")
    let query = this.supabase.db.from("calendar_entries").select("id,space_id,event_id,quotation_id,entry_type,status,starts_at,ends_at,is_public,title,notes,created_at,updated_at,spaces(name)").order("starts_at").limit(500)
    if (spaceId) query = query.eq("space_id", spaceId)
    if (from) query = query.gte("ends_at", from)
    if (to) query = query.lte("starts_at", to)
    const { data, error } = await query
    if (error) throw error
    return data ?? []
  }

  async create(input: any, userId: string) {
    if (input.spaceId != null && !/^[0-9a-f-]{36}$/i.test(input.spaceId)) throw new BadRequestException("Espacio no válido.")
    if (!(TYPES as readonly unknown[]).includes(input.entryType) || typeof input.title !== "string" || !input.title.trim() || input.title.trim().length > 180 || typeof input.notes === "string" && input.notes.length > 2000)
      throw new BadRequestException("Completa el tipo y título del compromiso.")
    const startsAt = new Date(input.startsAt)
    const endsAt = new Date(input.endsAt)
    if (!Number.isFinite(startsAt.valueOf()) || !Number.isFinite(endsAt.valueOf()) || endsAt <= startsAt) throw new BadRequestException("El intervalo horario no es válido.")
    const { data, error } = await this.supabase.db.rpc("create_calendar_entry_checked", {
      p_space_id: input.spaceId || null, p_entry_type: input.entryType, p_starts_at: startsAt.toISOString(), p_ends_at: endsAt.toISOString(),
      p_title: input.title.trim(), p_event_id: null, p_quotation_id: null, p_notes: input.notes?.trim() || null, p_created_by: userId,
    })
    if (error) {
      if (error.message.includes("space_unavailable")) throw new BadRequestException("El espacio ya tiene un compromiso confirmado en ese intervalo.")
      throw error
    }
    return { id: data }
  }

  async confirmQuotationReservation(input: any, userId: string) {
    if (!/^[0-9a-f-]{36}$/i.test(input.quotationId) || !/^[0-9a-f-]{36}$/i.test(input.spaceId)) throw new BadRequestException("Selecciona una solicitud y un espacio válidos.")
    const startsAt = new Date(input.startsAt)
    const endsAt = new Date(input.endsAt)
    if (!Number.isFinite(startsAt.valueOf()) || !Number.isFinite(endsAt.valueOf()) || endsAt <= startsAt) throw new BadRequestException("El intervalo de reserva no es válido.")
    const { data: quotation, error: quoteError } = await this.supabase.db.from("quotations").select("id,status,event_type").eq("id", input.quotationId).maybeSingle()
    if (quoteError) throw quoteError
    if (!quotation || quotation.status !== "accepted") throw new BadRequestException("Solo se puede confirmar una cotización aceptada.")
    const { data: requestedSpaces, error: spacesError } = await this.supabase.db.from("quotation_spaces").select("space_id").eq("quotation_id", quotation.id)
    if (spacesError) throw spacesError
    const allowedSpaceIds = (requestedSpaces ?? []).map((item) => item.space_id)
    if (allowedSpaceIds.length && !allowedSpaceIds.includes(input.spaceId)) throw new BadRequestException("El espacio debe estar entre los solicitados en la cotización.")
    const { data: existing, error: existingError } = await this.supabase.db.from("calendar_entries").select("id")
      .eq("quotation_id", quotation.id).eq("space_id", input.spaceId).eq("status", "confirmed").maybeSingle()
    if (existingError) throw existingError
    if (existing) return { id: existing.id, alreadyConfirmed: true }
    const { data, error } = await this.supabase.db.rpc("create_calendar_entry_checked", {
      p_space_id: input.spaceId,
      p_entry_type: "reservation",
      p_starts_at: startsAt.toISOString(),
      p_ends_at: endsAt.toISOString(),
      p_title: `Reserva confirmada · ${quotation.event_type}`,
      p_event_id: null,
      p_quotation_id: quotation.id,
      p_notes: null,
      p_created_by: userId,
    })
    if (error) {
      if (error.message.includes("space_unavailable")) throw new BadRequestException("El espacio ya tiene un compromiso confirmado en ese intervalo.")
      if (error.code === "23505") {
        const { data: concurrent } = await this.supabase.db.from("calendar_entries").select("id").eq("quotation_id", quotation.id).eq("space_id", input.spaceId).eq("status", "confirmed").maybeSingle()
        if (concurrent) return { id: concurrent.id, alreadyConfirmed: true }
      }
      throw error
    }
    return { id: data, alreadyConfirmed: false }
  }

  async cancel(id: string) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new BadRequestException("Compromiso no válido.")
    const { data, error } = await this.supabase.db.from("calendar_entries").update({ status: "cancelled" }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new NotFoundException("No se encontró el compromiso.")
    return { ok: true }
  }
}
