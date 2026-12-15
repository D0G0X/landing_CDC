import "server-only"
import type { AdminQuotationsRepository, QuotationsRepository } from "@/domain/repositories/quotations-repository"

import type { AdminEventsRepository } from "@/domain/repositories/admin-events-repository"
import type { AdminEventImagesRepository } from "@/domain/repositories/event-images-repository"
import type { EventsRepository } from "@/domain/repositories/events-repository"
import { ClerkAuthProvider } from "@/infrastructure/auth/clerk-auth-provider"
import { NestAdminUsersRepository, NestEventsRepository, NestQuotationsRepository, NestReviewsRepository, NestStorageProvider } from "@/infrastructure/api/nest-repositories"

export function getEventsRepository(): EventsRepository {
  return new NestEventsRepository()
}

export function getAdminEventsRepository(): AdminEventsRepository {
  return new NestEventsRepository()
}

export function getAdminEventImagesRepository(): AdminEventImagesRepository {
  return new NestEventsRepository()
}

export function getEventPhotoStorage() {
  return new NestStorageProvider()
}

export function getReviewsRepository() {
  return new NestReviewsRepository()
}

export function getAdminUsersRepository() {
  return new NestAdminUsersRepository()
}

export function getAuthProvider() {
  return new ClerkAuthProvider()
}

export function getQuotationsRepository(): QuotationsRepository {
  return new NestQuotationsRepository()
}

export function getAdminQuotationsRepository(): AdminQuotationsRepository {
  return new NestQuotationsRepository()
}
