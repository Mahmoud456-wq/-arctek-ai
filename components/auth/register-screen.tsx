"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { User, Mail, Lock, Check, Sparkles, ArrowRight, ArrowLeft, Clock } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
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

const STRENGTH = [
  { label: "Weak", color: "#ef4444" },
  { label: "Fair", color: "#f59e0b" },
  { label: "Strong", color: "#eab308" },
  { label: "Very Strong", color: "#10b981" },
]

function scorePassword(pw: string) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return Math.min(score, 4)
}

const GOALS = [
  "Better sleep",
  "More productive",
  "Build habits",
  "Reduce stress",
  "All of the above",
]

export function RegisterScreen() {
  const router = useRouter()
  const { signUpWithEmail, signInWithGoogle, error: authError, clearError, configured } = useAuth()
  const [phase, setPhase] = useState<"form" | "onboarding">("form")

  // form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Clear error on mount
  useEffect(() => {
    console.log("[v0] RegisterScreen mounted, clearing error")
    clearError()
  }, [clearError])

  const strength = scorePassword(password)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Register form submitted")
    clearError()
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = "Enter your full name"
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address"
    if (password.length < 6) next.password = "Password must be at least 6 characters"
    if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)
    if (Object.keys(next).length > 0) {
      console.log("[v0] Validation errors:", next)
      return
    }

    console.log("[v0] Validation passed, creating account")
    setLoading(true)
    const ok = await signUpWithEmail(email, password, name)
    setLoading(false)
    if (ok) {
      console.log("[v0] Sign up successful, moving to onboarding")
      setPhase("onboarding")
    } else {
      console.log("[v0] Sign up failed")
    }
  }

  const handleProvider = async (provider: string) => {
    if (provider !== "Google") {
      toast(`${provider} sign-up is coming soon`)
      return
    }
    console.log("[v0] Google sign up initiated")
    clearError()
    setGoogleLoading(true)
    const ok = await signInWithGoogle()
    setGoogleLoading(false)
    if (ok) {
      console.log("[v0] Google sign up successful")
      router.replace("/")
    } else {
      console.log("[v0] Google sign up failed")
    }
  }

  if (phase === "onboarding") {
    return <Onboarding initialName={name} />
  }

  return (
    <AuthBackground>
      <div className="flex items-center justify-between">
        <BrandMark tagline={false} />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={submit}
        className="glass mt-7 space-y-4 rounded-3xl p-6"
      >
        {!configured && <FirebaseSetupNotice />}
        {authError && <AuthErrorBanner message={authError} />}
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-tight">Create Account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent transition-opacity hover:opacity-80">
              Sign in
            </Link>
          </p>
        </div>

        <AuthField
          icon={User}
          placeholder="Full Name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          {password.length > 0 && (
            <div className="mt-2 flex items-center gap-2 pl-1">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        i < strength ? STRENGTH[strength - 1].color : "rgba(255,255,255,0.1)",
                    }}
                  />
                ))}
              </div>
              {strength > 0 && (
                <span
                  className="text-xs font-medium"
                  style={{ color: STRENGTH[strength - 1].color }}
                >
                  {STRENGTH[strength - 1].label}
                </span>
              )}
            </div>
          )}
        </div>
        <AuthField
          icon={Lock}
          password
          placeholder="Confirm Password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />

        <SubmitButton loading={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </SubmitButton>

        <OrDivider label="or sign up with" />
        <SocialButtons onProvider={handleProvider} loadingProvider={googleLoading ? "Google" : null} />
      </motion.form>
    </AuthBackground>
  )
}

/* ---------- Onboarding ---------- */

function Onboarding({ initialName }: { initialName: string }) {
  const router = useRouter()
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [wakeTime, setWakeTime] = useState("07:00")
  const [goals, setGoals] = useState<string[]>([])
  const [wake, setWake] = useState("06:30")

  const total = 4

  const realGoals = GOALS.slice(0, 4)
  const toggleGoal = (g: string) => {
    if (g === "All of the above") {
      setGoals((prev) => (prev.length === realGoals.length ? [] : [...realGoals]))
      return
    }
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))
  }

  const next = () => setStep((s) => Math.min(s + 1, total - 1))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const canContinue =
    (step === 0 && name.trim().length >= 2) ||
    (step === 1 && goals.length > 0) ||
    step === 2 ||
    step === 3

  return (
    <AuthBackground>
      {/* progress */}
      <div className="mb-8 flex items-center gap-2">
        {step > 0 && step < 3 && (
          <button
            type="button"
            onClick={back}
            aria-label="Back"
            className="mr-1 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-secondary/50 text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i <= step ? "bg-gradient-to-r from-primary to-accent" : "bg-white/10",
            )}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-balance">
                What&apos;s your name?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                ARIA will use this to personalize your experience.
              </p>
              <div className="glass mt-6 rounded-2xl p-1.5">
                <AuthField
                  icon={User}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-balance">
                What are your main goals?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">Select all that apply.</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {GOALS.map((g) => {
                  const active =
                    g === "All of the above"
                      ? goals.length === realGoals.length
                      : goals.includes(g)
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all",
                        active
                          ? "border-primary/60 bg-primary/15 text-foreground"
                          : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {active && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                      {g}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-balance">
                When do you usually wake up?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We&apos;ll tune your sleep and morning briefing around this.
              </p>
              <div className="glass mt-6 flex items-center gap-3 rounded-2xl px-4 py-3">
                <Clock className="h-5 w-5 text-accent" aria-hidden="true" />
                <input
                  type="time"
                  value={wake}
                  onChange={(e) => setWake(e.target.value)}
                  aria-label="Wake up time"
                  className="w-full bg-transparent text-lg font-semibold outline-none [color-scheme:dark]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <motion.span
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 280 }}
                className="glow-primary mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent"
              >
                <Sparkles className="h-8 w-8 text-white" aria-hidden="true" />
              </motion.span>
              <h2 className="mt-5 text-2xl font-bold tracking-tight text-balance">
                Welcome to Arctek AI{name ? `, ${name.split(" ")[0]}` : ""}!
              </h2>
              <div className="glass mt-5 rounded-2xl p-5 text-left">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent">
                    <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold">ARIA</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground text-pretty">
                  Hi {name ? name.split(" ")[0] : "there"}! I&apos;m ARIA, your personal AI coach.
                  I&apos;ll help you sleep better, stay focused, and build habits that stick. Let&apos;s
                  make today count.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8">
        {step < total - 1 ? (
          <SubmitButton
            type="button"
            disabled={!canContinue}
            onClick={next}
          >
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </SubmitButton>
        ) : (
          <SubmitButton
            type="button"
            onClick={() => {
              router.replace("/")
            }}
          >
            Let&apos;s get started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </SubmitButton>
        )}
      </div>
    </AuthBackground>
  )
}
