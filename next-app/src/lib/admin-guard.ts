import "server-only"
import { redirect } from "next/navigation"
import { authorizeAdmin, type AuthorizeAdminResult } from "@/application/auth/authorize-admin"
import type { AdminRole, AdminUser } from "@/domain/repositories/admin-users-repository"
import { getAdminUsersRepository, getAuthProvider } from "@/infrastructure/container"

export class AdminAuthorizationError extends Error {
  readonly code: "UNAUTHENTICATED" | "FORBIDDEN"
  readonly statusCode: 401 | 403

  constructor(code: "UNAUTHENTICATED" | "FORBIDDEN", message: string, statusCode: 401 | 403) {
    super(message)
    this.name = "AdminAuthorizationError"
    this.code = code
    this.statusCode = statusCode
  }
}

export function getAdminSession(allowedRoles?: readonly AdminRole[]): Promise<AuthorizeAdminResult> {
  return authorizeAdmin({
    authProvider: getAuthProvider(),
    adminUsersRepository: getAdminUsersRepository(),
    allowedRoles,
  })
}

/**
 * Guard para Server Components y Layouts de /admin.
 * Redirige a /sign-in si no hay sesión y a /acceso-denegado si no existe en admin_users o no tiene el rol.
 */
export async function requireAdminPage(allowedRoles?: readonly AdminRole[]): Promise<AdminUser> {
  const result = await getAdminSession(allowedRoles)
  if (result.status === "unauthenticated") {
    redirect("/sign-in")
  }
  if (result.status === "forbidden") {
    redirect("/acceso-denegado")
  }
  return result.user
}

/**
 * Guard obligatorio para Server Actions y Route Handlers administrativos.
 * Lanza AdminAuthorizationError (401/403) cuando la sesión o los permisos no son válidos.
 */
export async function requireAdminAction(allowedRoles?: readonly AdminRole[]): Promise<AdminUser> {
  const result = await getAdminSession(allowedRoles)
  if (result.status === "unauthenticated") {
    throw new AdminAuthorizationError(
      "UNAUTHENTICATED",
      "Debes iniciar sesión para realizar esta operación administrativa.",
      401,
    )
  }
  if (result.status === "forbidden") {
    throw new AdminAuthorizationError(
      "FORBIDDEN",
      "Tu cuenta no está autorizada o no tiene el rol requerido en admin_users.",
      403,
    )
  }
  return result.user
}
