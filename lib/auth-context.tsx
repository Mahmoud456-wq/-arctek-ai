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
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const guard = () => {
      if (!isFirebaseConfigured || !auth) {
        setError(NOT_CONFIGURED_MESSAGE)
        return false
      }
      return true
    }

    return {
      user,
      loading,
      error,
      configured: isFirebaseConfigured,
      clearError: () => setError(null),

      async signInWithEmail(email, password) {
        if (!guard()) return false
        setError(null)
        try {
          await signInWithEmailAndPassword(auth!, email, password)
          return true
        } catch (e: any) {
          setError(friendlyError(e?.code ?? ""))
          return false
        }
      },

      async signUpWithEmail(email, password, name) {
        if (!guard()) return false
        setError(null)
        try {
          const cred = await createUserWithEmailAndPassword(auth!, email, password)
          if (name) await updateProfile(cred.user, { displayName: name })
          await createUserProfile(cred.user, name)
          return true
        } catch (e: any) {
          setError(friendlyError(e?.code ?? ""))
          return false
        }
      },

      async signInWithGoogle() {
        if (!guard()) return false
        setError(null)
        try {
          const provider = new GoogleAuthProvider()
          const cred = await signInWithPopup(auth!, provider)
          await createUserProfile(cred.user, cred.user.displayName ?? "")
          return true
        } catch (e: any) {
          setError(friendlyError(e?.code ?? ""))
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
