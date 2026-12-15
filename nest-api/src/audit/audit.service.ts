import { BadRequestException, Injectable } from "@nestjs/common"
import { SupabaseService } from "../supabase/supabase.service"

export type AuditActor = { clerk_user_id: string; role: "admin" | "editor" }

@Injectable()
export class AuditService {
  constructor(private readonly supabase: SupabaseService) {}

  async record(actor: AuditActor, action: string, entityType: string, entityId?: string | null, details: Record<string, unknown> = {}) {
    const { error } = await this.supabase.db.from("admin_audit_log").insert({
      actor_clerk_user_id: actor.clerk_user_id,
      actor_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      details,
    })
    if (error) throw error
  }

  async overview() {
    const count = async (table: string, filters: Array<[string, string]> = []) => {
      let query = this.supabase.db.from(table).select("id", { count: "exact", head: true })
      for (const [column, value] of filters) query = query.eq(column, value)
      const { count: total, error } = await query
      if (error) throw error
      return total ?? 0
    }
    const [publishedEvents, draftEvents, openQuotations, pendingReviews, receivedVisits] = await Promise.all([
      count("events", [["status", "published"]]),
      count("events", [["status", "draft"]]),
      count("quotations", [["status", "received"]]),
      count("reviews", [["status", "pending"]]),
      count("visit_requests", [["status", "received"]]),
    ])
    return { publishedEvents, draftEvents, openQuotations, pendingReviews, receivedVisits }
  }

  async list(page = 1, limit = 30) {
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100)
      throw new BadRequestException("Paginación no válida.")
    const { data, count, error } = await this.supabase.db.from("admin_audit_log")
      .select("id,actor_clerk_user_id,actor_role,action,entity_type,entity_id,details,created_at", { count: "exact" })
      .order("created_at", { ascending: false }).range((page - 1) * limit, page * limit - 1)
    if (error) throw error
    return { items: data ?? [], total: count ?? 0 }
  }
}
