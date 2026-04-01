import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decrypt } from "@/lib/session"

const PUBLIC_PATHS = ["/login", "/register"]

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isPublicPath = PUBLIC_PATHS.some((p) => path.startsWith(p))

  const sessionCookie = request.cookies.get("session")?.value
  const session = await decrypt(sessionCookie)
  const isAuthenticated = !!session?.userId

  // Si no está autenticado y quiere ir a una ruta protegida → login
  if (!isAuthenticated && !isPublicPath) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Si está autenticado y quiere ir a login/register → dashboard
  if (isAuthenticated && isPublicPath) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)"],
}
