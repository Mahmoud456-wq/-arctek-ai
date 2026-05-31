import type { Metadata } from "next"
import { ForgotPasswordScreen } from "@/components/auth/forgot-password-screen"

export const metadata: Metadata = {
  title: "Reset Password — Arctek AI",
  description: "Reset your Arctek AI account password.",
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />
}
