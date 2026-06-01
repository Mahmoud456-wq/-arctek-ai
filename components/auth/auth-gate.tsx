"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Spinner } from "@/components/ui/spinner"

// Routes accessible without authentication.
const PUBLIC_ROUTES = ["/login", "/register", "/forgot-password"]

function isPublic(pathname: string) {
  return PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading, configured } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const onPublic = isPublic(pathname)

  useEffect(() => {
    // When Firebase is not configured, allow the app through so setup
    // instructions render instead of redirect loops.
    if (!configured || loading) return

    if (!user && !onPublic) {
      router.replace("/login")
    } else if (user && onPublic) {
      router.replace("/")
    }
  }, [user, loading, configured, onPublic, router])

  // While auth state resolves (or a redirect is pending), show a spinner
  // instead of flashing protected content.
  if (configured && loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Spinner className="size-6 text-primary" />
      </div>
    )
  }

  if (configured && !loading) {
    if (!user && !onPublic) return null
    if (user && onPublic) return null
  }

  return <>{children}</>
}
