import "server-only"
import { auth } from "@clerk/nextjs/server"

const baseUrl = () => (process.env.NEST_API_URL ?? "http://localhost:4000/api").replace(/\/$/, "")

export async function nestApi(path: string, init: RequestInit = {}, authenticated = false): Promise<Response> {
  const headers = new Headers(init.headers)
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json")
  if (authenticated) {
    const { getToken } = await auth()
    const token = await getToken()
    if (!token) throw new Error("Inicia sesión para continuar.")
    headers.set("Authorization", `Bearer ${token}`)
  }
  const url = /^https?:\/\//i.test(path) ? path : `${baseUrl()}${path.startsWith("/") ? path : `/${path}`}`
  return fetch(url, { ...init, headers, cache: "no-store" })
}

export async function nestJson<T>(path: string, init: RequestInit = {}, authenticated = false): Promise<T> {
  const response = await nestApi(path, init, authenticated)
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = typeof payload?.message === "string" ? payload.message : `La API Nest respondió ${response.status}.`
    throw new Error(message)
  }
  return response.json() as Promise<T>
}
