"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { LogOut, ChevronRight, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/lib/auth-context"
import { moreMenuNav } from "@/lib/navigation"
import { toast } from "sonner"

const LIVE_ROUTES = new Set(["/aria", "/notes", "/journal", "/analytics", "/settings"])

type MoreMenuProps = {
  open: boolean
  onClose: () => void
  userName: string
  userEmail: string
}

export function MoreMenu({ open, onClose, userName, userEmail }: MoreMenuProps) {
  const router = useRouter()
  const { signOut } = useAuth()
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 38 }}
            className="glass-strong fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-xs flex-col rounded-r-3xl p-5"
            role="dialog"
            aria-label="Menu"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 ring-2 ring-primary/40">
                  <AvatarImage src="/diverse-user-avatars.png" alt="" />
                  <AvatarFallback className="bg-secondary font-medium">
                    {userName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <p className="font-semibold tracking-tight">{userName}</p>
                  <p className="text-xs text-muted-foreground">{userEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="More" className="mt-7 flex flex-1 flex-col gap-1">
              {moreMenuNav.map((item, i) => {
                const Icon = item.icon
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.05 }}
                    onClick={() => {
                      if (LIVE_ROUTES.has(item.href)) {
                        router.push(item.href)
                      } else {
                        toast(`${item.label} coming soon`)
                      }
                      onClose()
                    }}
                    className="group flex items-center justify-between rounded-xl border border-transparent px-3 py-3 text-left transition-colors hover:border-white/8 hover:bg-secondary/60"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/80 text-accent">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium">{item.label}</span>
                    </span>
                    <ChevronRight
                      className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>
                )
              })}
            </nav>

            <button
              type="button"
              onClick={async () => {
                await signOut()
                router.replace("/login")
                onClose()
              }}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
