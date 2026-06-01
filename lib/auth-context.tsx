"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { auth, db, isFirebaseConfigured } from "@/lib/firebase"

export type OnboardingData = {
  name?: string
  goals?: string[]
  wakeUpTime?: string
}

type AuthContextValue = {
  user: User | null
  loading: boolean
  error: string | null
  configured: boolean
  clearError: () => void
  signInWithEmail: (email: string, password: string) => Promise<boolean>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<boolean>
  signInWithGoogle: () => Promise<boolean>
  completeOnboarding: (data: OnboardingData) => Promise<void>
  resetPassword: (email: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const NOT_CONFIGURED_MESSAGE =
  "Firebase is not configured. Add your Firebase environment variables to enable authentication."

// Map Firebase error codes to friendly, user-facing messages.
function friendlyError(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "That email address looks invalid."
    case "auth/user-disabled":
      return "This account has been disabled."
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password."
    case "auth/email-already-in-use":
      return "An account with this email already exists."
    case "auth/weak-password":
      return "Password should be at least 6 characters."
    case "auth/popup-closed-by-user":
      return "Sign-in was cancelled."
    case "auth/popup-blocked":
      return "Popup was blocked. Please allow popups and try again."
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later."
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again."
    default:
      return "Something went wrong. Please try again."
  }
}

async function createUserProfile(user: User, name: string, extra: Record<string, unknown> = {}) {
  if (!db) return
  const ref = doc(db, "users", user.uid)
  const existing = await getDoc(ref)
  if (existing.exists()) return
  await setDoc(ref, {
    name: name || user.displayName || "",
    email: user.email || "",
    createdAt: serverTimestamp(),
    plan: "free",
    onboardingCompleted: false,
    goals: [],
    wakeUpTime: "",
    settings: {
      theme: "dark",
      accentColor: "purple",
      morningBriefing: true,
      eveningReflection: true,
      sleepGoal: 8,
    },
    ...extra,
  })
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log("[v0] AuthProvider mount - isFirebaseConfigured:", isFirebaseConfigured)
    if (!isFirebaseConfigured || !auth) {
      console.log("[v0] Firebase not configured, setting error")
      setLoading(false)
      return
    }
    console.log("[v0] Firebase configured, setting up auth listener")
    const unsub = onAuthStateChanged(auth, (u) => {
      console.log("[v0] Auth state changed, user:", u?.email ?? "null")
      setUser(u)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const guard = () => {
      if (!isFirebaseConfigured || !auth) {
        console.log("[v0] Guard: Firebase not configured")
        // Don't set error here - only set it when user tries to sign in
        return false
      }
      return true
    }

    return {
      user,
      loading,
      error,
      configured: isFirebaseConfigured,
      clearError: () => {
        console.log("[v0] Clearing error")
        setError(null)
      },

      async signInWithEmail(email, password) {
        if (!guard()) {
          setError(NOT_CONFIGURED_MESSAGE)
          return false
        }
        setError(null)
        try {
          console.log("[v0] Signing in with email:", email)
          await signInWithEmailAndPassword(auth!, email, password)
          console.log("[v0] Sign in successful")
          return true
        } catch (e: any) {
          const msg = friendlyError(e?.code ?? "")
          console.log("[v0] Sign in error:", e?.code, "->", msg)
          setError(msg)
          return false
        }
      },

      async signUpWithEmail(email, password, name) {
        if (!guard()) {
          setError(NOT_CONFIGURED_MESSAGE)
          return false
        }
        setError(null)
        try {
          console.log("[v0] Creating account:", email)
          const cred = await createUserWithEmailAndPassword(auth!, email, password)
          console.log("[v0] Account created, updating profile")
          if (name) await updateProfile(cred.user, { displayName: name })
          await createUserProfile(cred.user, name)
          console.log("[v0] Sign up successful")
          return true
        } catch (e: any) {
          const msg = friendlyError(e?.code ?? "")
          console.log("[v0] Sign up error:", e?.code, "->", msg, e?.message)
          setError(msg)
          return false
        }
      },

      async signInWithGoogle() {
        if (!guard()) {
          setError(NOT_CONFIGURED_MESSAGE)
          return false
        }
        setError(null)
        try {
          console.log("[v0] Starting Google sign in")
          const provider = new GoogleAuthProvider()
          const cred = await signInWithPopup(auth!, provider)
          await createUserProfile(cred.user, cred.user.displayName ?? "")
          console.log("[v0] Google sign in successful")
          return true
        } catch (e: any) {
          const msg = friendlyError(e?.code ?? "")
          console.log("[v0] Google sign in error:", e?.code, "->", msg)
          setError(msg)
          return false
        }
      },

      async completeOnboarding(data) {
        if (!db || !auth?.currentUser) return
        const ref = doc(db, "users", auth.currentUser.uid)
        await setDoc(
          ref,
          {
            onboardingCompleted: true,
            ...(data.name ? { name: data.name } : {}),
            ...(data.goals ? { goals: data.goals } : {}),
            ...(data.wakeUpTime ? { wakeUpTime: data.wakeUpTime } : {}),
          },
          { merge: true },
        )
      },

      async resetPassword(email) {
        if (!guard()) return false
        setError(null)
        try {
          await sendPasswordResetEmail(auth!, email)
          return true
        } catch (e: any) {
          setError(friendlyError(e?.code ?? ""))
          return false
        }
      },

      async signOut() {
        if (!auth) return
        await fbSignOut(auth)
      },
    }
  }, [user, loading, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
