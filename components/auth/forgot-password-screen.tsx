"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Mail, ArrowLeft, MailCheck } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import {
  AuthBackground,
  BrandMark,
  AuthField,
  SubmitButton,
  AuthErrorBanner,
  FirebaseSetupNotice,
} from "./auth-ui"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ForgotPasswordScreen() {
  const { resetPassword, error: authError, clearError, configured } = useAuth()
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    if (!EMAIL_RE.test(email)) {
      setError("Enter a valid email address")
      return
    }
    setError(undefined)
    setLoading(true)
    const ok = await resetPassword(email)
    setLoading(false)
    if (ok) setSent(true)
  }

  return (
    <AuthBackground>
      <BrandMark tagline={false} />

      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass mt-8 rounded-3xl p-7 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
              <MailCheck className="h-7 w-7 text-emerald-400" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold tracking-tight">Check your email</h2>
            <p className="mt-1.5 text-sm text-muted-foreground text-pretty">
              We sent a password reset link to{" "}
              <span className="font-medium text-foreground">{email}</span>.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-secondary/50 py-3 text-sm font-medium transition-colors hover:bg-secondary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to login
            </Link>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={submit}
            className="glass mt-8 space-y-4 rounded-3xl p-6"
          >
            {!configured && <FirebaseSetupNotice />}
            {(error || authError) && <AuthErrorBanner message={error || authError || ""} />}
            <div className="text-center">
              <h2 className="text-lg font-bold tracking-tight">Reset password</h2>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">
                Enter your email and we&apos;ll send you a reset link.
              </p>
            </div>
            <AuthField
              icon={Mail}
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
            />
            <SubmitButton loading={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </SubmitButton>
            <Link
              href="/login"
              className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to login
            </Link>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthBackground>
  )
}
