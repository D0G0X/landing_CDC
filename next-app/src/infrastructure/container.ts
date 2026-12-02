import "server-only"
import { SupabaseEventsRepository } from "@/infrastructure/database/supabase/events-repository"

export function getEventsRepository() {
  return new SupabaseEventsRepository()
}

