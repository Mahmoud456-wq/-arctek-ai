import { AnalyticsScreen } from "@/components/analytics-screen"

export const metadata = {
  title: "Analytics — Arctek AI",
  description: "Data-rich insights across sleep, productivity, habits, focus, and mood.",
}

export default function AnalyticsPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-4 pb-10 pt-[max(env(safe-area-inset-top),1rem)]">
      <AnalyticsScreen />
    </main>
  )
}
