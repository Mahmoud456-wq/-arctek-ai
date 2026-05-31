import type { Metadata } from "next"
import { LoginScreen } from "@/components/auth/login-screen"

export const metadata: Metadata = {
  title: "Sign In — Arctek AI",
  description: "Sign in to your Arctek AI account.",
}

export default function LoginPage() {
  return <LoginScreen />
}
