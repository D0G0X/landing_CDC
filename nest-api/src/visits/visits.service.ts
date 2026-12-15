import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { createHash } from "node:crypto"
import { SupabaseService } from "../supabase/supabase.service"

const STATUSES = ["received", "reviewing", "coordinating", "confirmed", "cancelled", "closed"] as const
const TYPES = ["technical", "commercial", "institutional", "other"] as const

@Injectable()
export class VisitsService {
  constructor(private readonly supabase: SupabaseService) {}

  async create(input: any) {
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : ""
    const organization = typeof input.organization === "string" ? input.organization.trim() : ""
    const email = typeof input.email === "string" ? input.email.trim() : ""
    const phone = typeof input.phone === "string" ? input.phone.trim() : ""
    const notes = typeof input.notes === "string" ? input.notes.trim() : ""
    const visitType = input.visitType
    if (!fullName || fullName.length > 160 || organization.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      !/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6 || phone.length > 40 || !(TYPES as readonly unknown[]).includes(visitType) || notes.length > 2000)
      throw new BadRequestException("Revisa los datos de la solicitud de visita.")
    const preferredDate = input.preferredDate || null
    if (preferredDate && (typeof preferredDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || new Date(`${preferredDate}T00:00:00Z`).toISOString().slice(0, 10) !== preferredDate))
      throw new BadRequestException("La fecha preferida no es válida.")
    const visitorCount = input.estimatedVisitors == null || input.estimatedVisitors === "" ? null : Number(input.estimatedVisitors)
    if (visitorCount !== null && (!Number.isInteger(visitorCount) || visitorCount < 1 || visitorCount > 1000)) throw new BadRequestException("El número de visitantes no es válido.")
    if (typeof input.idempotencyKey !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(input.idempotencyKey)) throw new BadRequestException("Recarga el formulario e inténtalo de nuevo.")
    const emailHash = createHash("sha256").update(email.toLowerCase()).digest("hex")
    const { data, error } = await this.supabase.db.rpc("create_visit_request", { p_payload: { fullName, organization, email, phone, visitType, preferredDate, estimatedVisitors: visitorCount, notes, idempotencyKey: input.idempotencyKey, emailHash } })
    if (error) throw error
    return data as { id: string; trackingReference: string }
  }

  async list(status?: string) {
    if (status && !(STATUSES as readonly string[]).includes(status)) throw new BadRequestException("Estado de visita no válido.")
    let query = this.supabase.db.from("visit_requests").select("id,tracking_reference,full_name,organization,email,phone,visit_type,preferred_date,estimated_visitors,notes,status,admin_notes,created_at,updated_at", { count: "exact" })
    if (status) query = query.eq("status", status)
    const { data, count, error } = await query.order("created_at", { ascending: false }).limit(100)
    if (error) throw error
    return { items: data ?? [], total: count ?? 0 }
  }

  async update(id: string, version: string, status: string, adminNotes: string) {
    if (!(STATUSES as readonly string[]).includes(status) || typeof adminNotes !== "string" || adminNotes.length > 3000)
      throw new BadRequestException("Estado u observaciones no válidos.")
    const { data, error } = await this.supabase.db.from("visit_requests").update({ status, admin_notes: adminNotes.trim() || null })
      .eq("id", id).eq("updated_at", version).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new NotFoundException("La solicitud cambió o ya no existe.")
    return { ok: true }
  }
}
