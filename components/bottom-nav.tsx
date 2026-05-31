"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { primaryNav } from "@/lib/navigation"

type BottomNavProps = {
  active: string
  onChange: (id: string) => void
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2"
    >
      <div className="glass-strong mx-3 flex w-full max-w-md items-center justify-between gap-0.5 rounded-2xl px-1.5 py-1.5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.8)]">
        {primaryNav.map((item) => {
          const isActive = active === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors",
                isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 rounded-xl bg-primary glow-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative flex flex-col items-center gap-1">
                <Icon className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
                <span className="leading-none">{item.label}</span>
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
