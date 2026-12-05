import type { AdminRole, AdminUser, AdminUsersRepository } from "@/domain/repositories/admin-users-repository"
import type { AuthProvider } from "@/domain/repositories/auth-provider"

export type AuthorizeAdminResult =
  | { status: "unauthenticated" }
  | {
      status: "forbidden"
      userId: string
      reason: "not_registered_or_inactive" | "insufficient_role"
      role?: AdminRole
    }
  | { status: "authorized"; user: AdminUser }

export interface AuthorizeAdminDeps {
  authProvider: AuthProvider
  adminUsersRepository: AdminUsersRepository
  allowedRoles?: readonly AdminRole[]
}

export async function authorizeAdmin({
  authProvider,
  adminUsersRepository,
  allowedRoles,
}: AuthorizeAdminDeps): Promise<AuthorizeAdminResult> {
  const session = await authProvider.getSession()
  if (!session) {
    return { status: "unauthenticated" }
  }

  const adminUser = await adminUsersRepository.findActiveByClerkUserId(session.userId)
  if (!adminUser || !adminUser.active) {
    return {
      status: "forbidden",
      userId: session.userId,
      reason: "not_registered_or_inactive",
    }
  }

  if (allowedRoles?.length && !allowedRoles.includes(adminUser.role)) {
    return {
      status: "forbidden",
      userId: session.userId,
      reason: "insufficient_role",
      role: adminUser.role,
    }
  }

  return { status: "authorized", user: adminUser }
}
