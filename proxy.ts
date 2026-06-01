import { NextResponse, type NextRequest } from "next/server"

// Public routes that never require authentication.
export const PUBLIC_ROUTES = ["/login", "/register", "/forgot-password"]

// NOTE: Arctek AI uses the Firebase client SDK, which persists the session in
// the browser (IndexedDB) rather than in cookies. Server middleware therefore
// cannot reliably read auth state, so the actual redirect enforcement happens
// client-side in components/auth/auth-gate.tsx. This proxy is kept as a
// pass-through so it never causes redirect loops, and is the place to add
// server-side checks if you later adopt Firebase session cookies.
export function proxy(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)"],
}
