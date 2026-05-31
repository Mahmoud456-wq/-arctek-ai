import type { Metadata } from "next"
import { RegisterScreen } from "@/components/auth/register-screen"

export const metadata: Metadata = {
  title: "Create Account — Arctek AI",
  description: "Create your Arctek AI account and meet ARIA, your personal AI coach.",
}

export default function RegisterPage() {
  return <RegisterScreen />
}
