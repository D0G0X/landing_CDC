import "server-only"
import type { AdminEventsRepository } from "@/domain/repositories/admin-events-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import { ClerkAuthProvider } from "@/infrastructure/auth/clerk-auth-provider"
import { SupabaseAdminUsersRepository } from "@/infrastructure/database/supabase/admin-users-repository"
import { SupabaseEventsRepository } from "@/infrastructure/database/supabase/events-repository"

export function getEventsRepository(): EventsRepository {
  return new SupabaseEventsRepository()
}

export function getAdminEventsRepository(): AdminEventsRepository {
  return new SupabaseEventsRepository()
}

export function getAdminUsersRepository() {
  return new SupabaseAdminUsersRepository()
}

export function getAuthProvider() {
  return new ClerkAuthProvider()
}
