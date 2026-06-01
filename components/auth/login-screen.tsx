"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Mail, Lock } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import {
  AuthBackground,
  BrandMark,
  AuthField,
  SubmitButton,
  OrDivider,
  SocialButtons,
  AuthErrorBanner,
  FirebaseSetupNotice,
} from "./auth-ui"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginScreen() {
  const router = useRouter()
  const { signInWithEmail, signInWithGoogle, error, clearError, configured } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    const next: typeof errors = {}
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address"
    if (password.length < 6) next.password = "Password must be at least 6 characters"
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    const ok = await signInWithEmail(email, password)
    setLoading(false)
    if (ok) {
      toast.success("Welcome back!")
      router.replace("/")
    }
  }

  const handleProvider = async (provider: string) => {
    if (provider !== "Google") {
      toast(`${provider} sign-in is coming soon`)
      return
    }
    clearError()
    setGoogleLoading(true)
    const ok = await signInWithGoogle()
    setGoogleLoading(false)
    if (ok) {
      toast.success("Welcome back!")
      router.replace("/")
    }
  }

  return (
    <AuthBackground>
      <BrandMark />

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={submit}
        className="glass mt-8 space-y-4 rounded-3xl p-6"
      >
        {!configured && <FirebaseSetupNotice />}
        {error && <AuthErrorBanner message={error} />}
        <AuthField
          icon={Mail}
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <div>
          <AuthField
            icon={Lock}
            password
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <div className="mt-2 flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-accent transition-opacity hover:opacity-80"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <SubmitButton loading={loading}>{loading ? "Signing in..." : "Sign In"}</SubmitButton>

        <OrDivider />
        <SocialButtons onProvider={handleProvider} loadingProvider={googleLoading ? "Google" : null} />
      </motion.form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-foreground transition-opacity hover:opacity-80">
          Sign up
        </Link>
      </p>
    </AuthBackground>
  )
}
