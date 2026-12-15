import { Injectable } from "@nestjs/common"
import { createClient, SupabaseClient } from "@supabase/supabase-js"

@Injectable()
export class SupabaseService {
  private client?: SupabaseClient
  get db(): SupabaseClient {
    if (!this.client) {
      const url = process.env.SUPABASE_URL
      const key = process.env.SUPABASE_SECRET_KEY
      if (!url || !key) throw new Error("Configure SUPABASE_URL and SUPABASE_SECRET_KEY in the API environment.")
      this.client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    }
    return this.client
  }
}
