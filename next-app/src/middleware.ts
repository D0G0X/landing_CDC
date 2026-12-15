import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"

const isProtectedAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"])

export default clerkMiddleware(async (auth, request) => {
  if (isProtectedAdminRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    "/admin(.*)",
    "/api/admin(.*)",
    "/sign-in(.*)",
    "/acceso-denegado",
  ],
}
