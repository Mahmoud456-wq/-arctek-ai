"use client"

import { useState, useEffect } from "react"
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

  // Clear error on mount
  useEffect(() => {
    console.log("[v0] LoginScreen mounted, clearing error")
    clearError()
  }, [clearError])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Login form submitted")
    clearError()
    const next: typeof errors = {}
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address"
    if (password.length < 6) next.password = "Password must be at least 6 characters"
    setErrors(next)
    if (Object.keys(next).length > 0) {
      console.log("[v0] Validation errors:", next)
      return
    }

    console.log("[v0] Validation passed, signing in")
    setLoading(true)
    const ok = await signInWithEmail(email, password)
    setLoading(false)
    if (ok) {
      console.log("[v0] Sign in successful")
      toast.success("Welcome back!")
      router.replace("/")
    } else {
      console.log("[v0] Sign in failed")
    }
  }

  const handleProvider = async (provider: string) => {
    if (provider !== "Google") {
      toast(`${provider} sign-in is coming soon`)
      return
    }
    console.log("[v0] Google sign in initiated")
    clearError()
    setGoogleLoading(true)
    const ok = await signInWithGoogle()
    setGoogleLoading(false)
    if (ok) {
      console.log("[v0] Google sign in successful")
      toast.success("Welcome back!")
      router.replace("/")
    } else {
      console.log("[v0] Google sign in failed")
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
