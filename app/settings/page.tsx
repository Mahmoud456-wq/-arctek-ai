import type { Metadata } from "next"
import { SettingsScreen } from "@/components/settings-screen"

export const metadata: Metadata = {
  title: "Settings — Arctek AI",
  description: "Manage your profile, ARIA preferences, notifications, and integrations.",
}

export default function SettingsPage() {
  return <SettingsScreen />
}
