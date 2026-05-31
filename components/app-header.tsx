"use client"

import { motion } from "framer-motion"
import { Bell, Sparkles } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type AppHeaderProps = {
  userName: string
  notificationCount?: number
  onOpenNotifications?: () => void
  onOpenProfile?: () => void
}

export function AppHeader({
  userName,
  notificationCount = 0,
  onOpenNotifications,
  onOpenProfile,
}: AppHeaderProps) {
  return (
    <header className="glass sticky top-0 z-30 rounded-b-3xl px-4 pb-3 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary glow-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-400"
              aria-hidden="true"
            />
            <span className="sr-only">ARIA assistant online</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Arctek AI</p>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              ARIA online
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifications${notificationCount ? `, ${notificationCount} unread` : ""}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-foreground transition-colors hover:bg-secondary"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {notificationCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile and menu"
            className="rounded-full ring-2 ring-primary/40 transition-transform active:scale-95"
          >
            <Avatar className="h-10 w-10">
              <AvatarImage src="/diverse-user-avatars.png" alt="" />
              <AvatarFallback className="bg-secondary text-sm font-medium">
                {userName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="mt-4"
      >
        <p className="text-sm text-muted-foreground">Good morning,</p>
        <h1 className="flex items-center gap-1.5 text-2xl font-bold tracking-tight text-balance">
          {userName}
          <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
        </h1>
      </motion.div>
    </header>
  )
}
