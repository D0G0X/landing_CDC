import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (!url || !publishableKey) {
      throw new Error(
        "Faltan las variables VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY.",
      )
    }
    client = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}
