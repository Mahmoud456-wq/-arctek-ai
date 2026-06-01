"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Repeat } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { MoreMenu } from "@/components/more-menu"
import { EmptyState } from "@/components/empty-state"
import { ErrorBoundary } from "@/components/error-boundary"
import { HomeDashboard } from "@/components/home-dashboard"
import { TasksScreen } from "@/components/tasks-screen"
import { HabitsScreen } from "@/components/habits-screen"
import { SleepScreen } from "@/components/sleep-screen"
import { FocusScreen } from "@/components/focus-screen"
import { primaryNav } from "@/lib/navigation"
import { toast } from "sonner"

export default function Page() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("home")
  const [menuOpen, setMenuOpen] = useState(false)

  const userName = user?.displayName || "Alex"
  const userEmail = user?.email || "alex@arctek.ai"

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
        userName={userName}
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
                <HomeDashboard userName={userName} />
              ) : activeTab === "tasks" ? (
                <TasksScreen />
              ) : activeTab === "habits" ? (
                <HabitsScreen />
              ) : activeTab === "sleep" ? (
                <SleepScreen />
              ) : activeTab === "focus" ? (
                <FocusScreen />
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
        userName={userName}
        userEmail={userEmail}
      />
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
