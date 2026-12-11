import "server-only"
import type { AdminQuotationsRepository, QuotationsRepository } from "@/domain/repositories/quotations-repository"
import { SupabaseQuotationsRepository } from "@/infrastructure/database/supabase/quotations-repository"

import type { AdminEventsRepository } from "@/domain/repositories/admin-events-repository"
import type { AdminEventImagesRepository } from "@/domain/repositories/event-images-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import { ClerkAuthProvider } from "@/infrastructure/auth/clerk-auth-provider"
import { SupabaseAdminUsersRepository } from "@/infrastructure/database/supabase/admin-users-repository"
import { SupabaseEventsRepository } from "@/infrastructure/database/supabase/events-repository"
import { SupabaseStorageProvider } from "@/infrastructure/storage/supabase/storage-provider"

export function getEventsRepository(): EventsRepository {
  return new SupabaseEventsRepository()
}

export function getAdminEventsRepository(): AdminEventsRepository {
  return new SupabaseEventsRepository()
}

export function getAdminEventImagesRepository(): AdminEventImagesRepository {
  return new SupabaseEventsRepository()
}

export function getEventPhotoStorage() {
  return new SupabaseStorageProvider()
}

export function getAdminUsersRepository() {
  return new SupabaseAdminUsersRepository()
}

export function getAuthProvider() {
  return new ClerkAuthProvider()
}

export function getQuotationsRepository(): QuotationsRepository {
  return new SupabaseQuotationsRepository()
}

export function getAdminQuotationsRepository(): AdminQuotationsRepository {
  return new SupabaseQuotationsRepository()
}
