import "server-only"

import { ClerkAuthProvider } from "@/infrastructure/auth/clerk-auth-provider"

import { SupabaseAdminUsersRepository } from "@/infrastructure/database/supabase/admin-users-repository"

import { SupabaseEventsRepository } from "@/infrastructure/database/supabase/events-repository"

import { SupabaseReviewsRepository } from "@/infrastructure/database/supabase/reviews-repository"

export function getEventsRepository() {
  return new SupabaseEventsRepository()
}

export function getReviewsRepository() {
  return new SupabaseReviewsRepository()
}

export function getAdminUsersRepository() {
  return new SupabaseAdminUsersRepository()
}

export function getAuthProvider() {
  return new ClerkAuthProvider()
}
