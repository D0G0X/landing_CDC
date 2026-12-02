import "server-only"
import { createClient } from "@supabase/supabase-js"

export function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !publishableKey) throw new Error("Faltan las variables públicas de Supabase.")

  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Privileged client for trusted server operations only; never import into UI/client modules. */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY
  if (!url || !secretKey) throw new Error("Falta configurar SUPABASE_SECRET_KEY solo en el servidor.")
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
