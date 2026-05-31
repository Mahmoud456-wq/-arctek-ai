"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  CheckSquare,
  Timer,
  Repeat,
  Moon,
  TrendingUp,
  Flame,
  Plus,
} from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { MoreMenu } from "@/components/more-menu"
import { EmptyState } from "@/components/empty-state"
import { ErrorBoundary } from "@/components/error-boundary"
import { primaryNav } from "@/lib/navigation"
import { toast } from "sonner"

const USER = { name: "Alex", email: "alex@arctek.ai" }

const stats = [
  { label: "Tasks done", value: "8/12", icon: CheckSquare, tint: "text-primary" },
  { label: "Focus time", value: "2h 40m", icon: Timer, tint: "text-accent" },
  { label: "Habit streak", value: "14 days", icon: Flame, tint: "text-primary" },
  { label: "Sleep score", value: "92", icon: Moon, tint: "text-accent" },
]

export default function Page() {
  const [activeTab, setActiveTab] = useState("home")
  const [menuOpen, setMenuOpen] = useState(false)

  const handleTabChange = (id: string) => {
    if (id === "more") {
      setMenuOpen(true)
      return
    }
    setActiveTab(id)
  }

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col">
      <AppHeader
        userName={USER.name}
        notificationCount={3}
        onOpenNotifications={() => toast("No new notifications")}
        onOpenProfile={() => setMenuOpen(true)}
      />

      <main className="flex-1 px-4 pb-28 pt-5">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === "home" ? (
                <HomeView />
              ) : (
                <TabPlaceholder id={activeTab} />
              )}
            </motion.div>
          </AnimatePresence>
        </ErrorBoundary>
      </main>

      <BottomNav active={menuOpen ? "more" : activeTab} onChange={handleTabChange} />

      <MoreMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        userName={USER.name}
        userEmail={USER.email}
      />
    </div>
  )
}

function HomeView() {
  return (
    <div className="space-y-5">
      <section>
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/70 ${stat.tint}`}>
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight">Up next</h2>
          <button
            type="button"
            onClick={() => toast.success("New item")}
            className="flex items-center gap-1 rounded-lg bg-secondary/70 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>
        <EmptyState
          icon={Repeat}
          title="Your day is clear"
          description="No scheduled items right now. Add a task or start a focus session to get going."
          actionLabel="Start focus session"
          onAction={() => toast("Focus session started")}
        />
      </section>
    </div>
  )
}

function TabPlaceholder({ id }: { id: string }) {
  const item = primaryNav.find((n) => n.id === id)
  const Icon = item?.icon ?? Repeat
  return (
    <EmptyState
      icon={Icon}
      title={`${item?.label ?? "Section"} is ready`}
      description="This space is wired into the Arctek AI shell. Build out this section next."
      actionLabel="Got it"
      onAction={() => toast(`${item?.label} opened`)}
    />
  )
}
