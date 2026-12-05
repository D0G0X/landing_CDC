import "server-only"
import { ClerkAuthProvider } from "@/infrastructure/auth/clerk-auth-provider"
import { SupabaseAdminUsersRepository } from "@/infrastructure/database/supabase/admin-users-repository"
import { SupabaseEventsRepository } from "@/infrastructure/database/supabase/events-repository"

export function getEventsRepository() {
  return new SupabaseEventsRepository()
}

export function getAdminUsersRepository() {
  return new SupabaseAdminUsersRepository()
}

export function getAuthProvider() {
  return new ClerkAuthProvider()
}
