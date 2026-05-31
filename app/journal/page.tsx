import { JournalScreen } from "@/components/journal-screen"

export const metadata = {
  title: "Journal — Arctek AI",
  description: "Reflect daily, track your mood, and get ARIA-powered emotional insights.",
}

export default function JournalPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md">
      <JournalScreen />
    </main>
  )
}
