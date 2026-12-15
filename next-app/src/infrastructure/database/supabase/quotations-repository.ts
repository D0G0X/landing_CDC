import "server-only"
import { randomUUID } from "node:crypto"
import type { QuotationInput, QuotationStatus, AdminQuotationsRepository } from "@/domain/repositories/quotations-repository"
import { createSupabaseAdminClient, createSupabaseServerClient } from "./client"

export class SupabaseQuotationsRepository implements AdminQuotationsRepository {
  async create(input: QuotationInput) {
    const id = randomUUID()
    const { error } = await createSupabaseServerClient().from("quotations").insert({
      id, full_name: input.fullName, email: input.email, phone: input.phone, organization: input.organization,
      event_type: input.eventType, event_date: input.eventDate, estimated_attendees: input.estimatedAttendees,
      description: input.description,
    })
    if (error) throw error
    return { id }
  }

  async list(page: number, limit: number, status?: QuotationStatus) {
    let query = createSupabaseAdminClient().from("quotations").select(
      "id,fullName:full_name,email,phone,organization,eventType:event_type,eventDate:event_date,estimatedAttendees:estimated_attendees,description,status,adminNotes:admin_notes,updatedAt:updated_at,createdAt:created_at",
      { count: "exact" },
    )
    if (status) query = query.eq("status", status)
    const { data, count, error } = await query.order("created_at", { ascending: false }).order("id")
      .range((page - 1) * limit, page * limit - 1)
    if (error) throw error
    return { items: data, total: count ?? 0 }
  }

  async update(id: string, version: string, status: QuotationStatus, notes: string) {
    const { data, error } = await createSupabaseAdminClient().from("quotations")
      .update({ status, admin_notes: notes || null }).eq("id", id).eq("updated_at", version).select("id").maybeSingle()
    if (error) throw error
    return Boolean(data)
  }
}
