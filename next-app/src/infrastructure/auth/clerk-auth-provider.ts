import "server-only"
import { auth } from "@clerk/nextjs/server"
import type { AuthProvider, AuthSession } from "@/domain/repositories/auth-provider"

export class ClerkAuthProvider implements AuthProvider {
  async getSession(): Promise<AuthSession | null> {
    const { userId } = await auth()
    return userId ? { userId } : null
  }
}
