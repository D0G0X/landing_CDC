export interface AuthSession {
  userId: string
}

export interface AuthProvider {
  getSession(): Promise<AuthSession | null>
}
