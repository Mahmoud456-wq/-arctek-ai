"use client"

import type React from "react"
import { useState } from "react"
import { motion } from "framer-motion"
import { Eye, EyeOff, Sparkles, AlertCircle, Settings2 } from "lucide-react"
import { cn } from "@/lib/utils"

/** Full-screen ambient dark background with purple + cyan glows and a grid overlay. */
export function AuthBackground({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-5 py-10">
      {/* glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full opacity-50 blur-[100px]"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.55), transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full opacity-40 blur-[100px]"
        style={{ background: "radial-gradient(circle, rgba(6,182,212,0.5), transparent 70%)" }}
      />
      {/* grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div className="relative z-10 w-full max-w-sm">{children}</div>
    </main>
  )
}

export function BrandMark({ tagline = true }: { tagline?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center">
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-gradient text-4xl font-extrabold tracking-tight"
      >
        Arctek AI
      </motion.h1>
      {tagline && (
        <>
          <p className="mt-2 text-sm text-muted-foreground">Your AI-powered life OS</p>
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 300 }}
            className="glow-primary mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent"
          >
            <Sparkles className="h-5 w-5 text-white" aria-hidden="true" />
          </motion.span>
        </>
      )}
    </div>
  )
}

export function AuthField({
  icon: Icon,
  type = "text",
  password,
  error,
  ...props
}: {
  icon: React.ComponentType<{ className?: string }>
  type?: string
  password?: boolean
  error?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false)
  const inputType = password ? (show ? "text" : "password") : type
  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-xl border bg-secondary/40 px-3.5 transition-colors focus-within:border-primary/60",
          error ? "border-destructive/60" : "border-white/10",
        )}
      >
        <Icon className="h-[18px] w-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type={inputType}
          className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
          {...props}
        />
        {password && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
          >
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 pl-1 text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function SubmitButton({
  loading,
  children,
  ...props
}: { loading?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="glow-primary flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-70"
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}

export function OrDivider({ label = "or continue with" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-white/10" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  )
}

export function SocialButtons({
  onProvider,
  loadingProvider = null,
}: {
  onProvider: (p: string) => void
  loadingProvider?: string | null
}) {
  const busy = loadingProvider !== null
  return (
    <div className="space-y-2.5">
      <button
        type="button"
        disabled={busy}
        onClick={() => onProvider("Google")}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-medium transition-colors hover:bg-white/10 disabled:opacity-60"
      >
        {loadingProvider === "Google" ? (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-foreground"
            aria-hidden="true"
          />
        ) : (
          <GoogleIcon className="h-[18px] w-[18px]" />
        )}
        Continue with Google
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onProvider("Apple")}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-medium transition-colors hover:bg-white/10 disabled:opacity-60"
      >
        <AppleIcon className="h-[18px] w-[18px]" />
        Continue with Apple
      </button>
    </div>
  )
}

/** Inline, user-friendly error banner for auth failures. */
export function AuthErrorBanner({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="text-pretty">{message}</span>
    </motion.div>
  )
}

/** Shown when Firebase env vars are missing so the app never crashes. */
export function FirebaseSetupNotice() {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-sm text-amber-300">
      <Settings2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="text-pretty">
        <p className="font-semibold">Firebase not configured</p>
        <p className="mt-0.5 text-amber-300/80">
          Add your Firebase environment variables in Project Settings to enable sign-in.
        </p>
      </div>
    </div>
  )
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  )
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c-.02-2.04 1.67-3.02 1.74-3.07-.95-1.39-2.43-1.58-2.95-1.6-1.26-.13-2.45.74-3.09.74-.63 0-1.61-.72-2.65-.7-1.37.02-2.63.79-3.33 2.01-1.42 2.46-.36 6.1 1.02 8.1.67.98 1.48 2.08 2.54 2.04 1.02-.04 1.4-.66 2.64-.66 1.23 0 1.58.66 2.65.64 1.09-.02 1.79-1 2.46-1.98.77-1.13 1.09-2.23 1.11-2.29-.02-.01-2.13-.82-2.15-3.25ZM15.1 6.4c.56-.68.94-1.62.84-2.56-.81.03-1.79.54-2.37 1.21-.52.6-.97 1.56-.85 2.48.9.07 1.82-.46 2.38-1.13Z" />
    </svg>
  )
}
