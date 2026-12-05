import test from "node:test"
import assert from "node:assert/strict"
import { authorizeAdmin } from "./authorize-admin.ts"
import type { AdminUser, AdminUsersRepository } from "../../domain/repositories/admin-users-repository"
import type { AuthProvider } from "../../domain/repositories/auth-provider"

function fakeAuthProvider(userId: string | null): AuthProvider {
  return {
    async getSession() {
      return userId ? { userId } : null
    },
  }
}

function fakeAdminUsersRepo(record: AdminUser | null): AdminUsersRepository {
  return {
    async findActiveByClerkUserId(clerkUserId: string) {
      if (!record || !record.active) return null
      return record.clerkUserId === clerkUserId ? record : null
    },
  }
}

test("retorna unauthenticated cuando no hay sesión en Clerk", async () => {
  const result = await authorizeAdmin({
    authProvider: fakeAuthProvider(null),
    adminUsersRepository: fakeAdminUsersRepo(null),
  })

  assert.deepEqual(result, { status: "unauthenticated" })
})

test("retorna forbidden cuando el usuario Clerk no está registrado o activo en admin_users", async () => {
  const result = await authorizeAdmin({
    authProvider: fakeAuthProvider("user_123"),
    adminUsersRepository: fakeAdminUsersRepo(null),
  })

  assert.deepEqual(result, {
    status: "forbidden",
    userId: "user_123",
    reason: "not_registered_or_inactive",
  })
})

test("retorna forbidden cuando el usuario tiene rol insuficiente", async () => {
  const editor: AdminUser = {
    id: "adm-1",
    clerkUserId: "user_editor",
    fullName: "Editor Prueba",
    email: "editor@uleam.edu.ec",
    role: "editor",
    active: true,
  }

  const result = await authorizeAdmin({
    authProvider: fakeAuthProvider("user_editor"),
    adminUsersRepository: fakeAdminUsersRepo(editor),
    allowedRoles: ["admin"],
  })

  assert.deepEqual(result, {
    status: "forbidden",
    userId: "user_editor",
    reason: "insufficient_role",
    role: "editor",
  })
})

test("retorna authorized cuando el usuario está activo y su rol está permitido", async () => {
  const admin: AdminUser = {
    id: "adm-2",
    clerkUserId: "user_david",
    fullName: "David",
    email: "david@uleam.edu.ec",
    role: "admin",
    active: true,
  }

  const result = await authorizeAdmin({
    authProvider: fakeAuthProvider("user_david"),
    adminUsersRepository: fakeAdminUsersRepo(admin),
    allowedRoles: ["admin", "editor"],
  })

  assert.deepEqual(result, {
    status: "authorized",
    user: admin,
  })
})
