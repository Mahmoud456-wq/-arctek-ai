import { AriaScreen } from "@/components/aria-screen"

export const metadata = {
  title: "ARIA — Arctek AI",
  description: "Chat with ARIA, your personal AI productivity and wellbeing coach.",
}

export default function AriaPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-4 pb-10 pt-[max(env(safe-area-inset-top),1rem)]">
      <AriaScreen />
    </main>
  )
}
