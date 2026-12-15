import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { SupabaseService } from "../supabase/supabase.service"

@Injectable()
export class ReviewsService {
  constructor(private readonly supabase: SupabaseService) {}
  async listApprovedPublic() {
    const { data, error } = await this.supabase.db.from("reviews")
      .select("id,fullName:full_name,rating,comment,createdAt:created_at")
      .eq("status", "approved").eq("verification_status", "verified").order("created_at", { ascending: false }).limit(24)
    if (error) throw error
    return data ?? []
  }
  async list(status: string) {
    if (!["pending", "approved", "rejected"].includes(status)) throw new BadRequestException("Estado no válido.")
    const { data, error } = await this.supabase.db.from("reviews").select("*").eq("status", status).order("created_at", { ascending: false })
    if (error) throw error
    return data ?? []
  }
  async create(input: any) {
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : ""
    const comment = typeof input.comment === "string" ? input.comment.trim() : ""
    const rating = Number(input.rating)
    if (!fullName || fullName.length > 120 || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 10 || comment.length > 2000)
      throw new BadRequestException("Revisa el nombre, la calificación y el texto de la reseña.")
    const { data, error } = await this.supabase.db.from("reviews").insert({ full_name: fullName, rating, comment, status: "pending" }).select("id").single()
    if (error) throw error
    return { id: data.id, status: "pending" }
  }
  async moderate(id: string, input: { status?: string; verificationStatus?: string; verificationNote?: string }) {
    const update: Record<string, string> = {}
    if (input.status !== undefined) {
      if (!["approved", "rejected"].includes(input.status)) throw new BadRequestException("Decisión no válida.")
      update.status = input.status
      update.moderated_at = new Date().toISOString()
    }
    if (input.verificationStatus !== undefined) {
      if (input.verificationStatus !== "verified" || typeof input.verificationNote !== "string" || input.verificationNote.trim().length < 10 || input.verificationNote.length > 1000)
        throw new BadRequestException("Registra una referencia válida del procedimiento de verificación.")
      update.verification_status = "verified"
      update.verification_note = input.verificationNote.trim()
    }
    if (!Object.keys(update).length) throw new BadRequestException("No se indicó un cambio para la reseña.")
    const { data, error } = await this.supabase.db.from("reviews").update(update).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new NotFoundException("No se encontró la reseña.")
    return { ok: true }
  }
}
