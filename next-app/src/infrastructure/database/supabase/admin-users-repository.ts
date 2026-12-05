import "server-only"
import type { AdminRole, AdminUser, AdminUsersRepository } from "@/domain/repositories/admin-users-repository"
import { createSupabaseAdminClient } from "./client"

type AdminUserRow = {
  id: string
  clerk_user_id: string
  full_name: string
  email: string
  role: AdminRole
  active: boolean
}

function mapAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    clerkUserId: row.clerk_user_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    active: row.active,
  }
}

export class SupabaseAdminUsersRepository implements AdminUsersRepository {
  async findActiveByClerkUserId(clerkUserId: string): Promise<AdminUser | null> {
    const normalizedId = clerkUserId.trim()
    if (!normalizedId) return null

    const { data, error } = await createSupabaseAdminClient()
      .from("admin_users")
      .select("id, clerk_user_id, full_name, email, role, active")
      .eq("clerk_user_id", normalizedId)
      .eq("active", true)
      .maybeSingle()

    if (error) {
      throw new Error(`No se pudo verificar el permiso administrativo: ${error.message}`)
    }

    return data ? mapAdminUser(data as AdminUserRow) : null
  }
}
