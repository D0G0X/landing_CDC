export type AdminRole = "admin" | "editor"

export interface AdminUser {
  id: string
  clerkUserId: string
  fullName: string
  email: string
  role: AdminRole
  active: boolean
}

export interface AdminUsersRepository {
  findActiveByClerkUserId(clerkUserId: string): Promise<AdminUser | null>
}
