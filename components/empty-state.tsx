"use client"

import type { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass flex flex-col items-center rounded-2xl px-6 py-12 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary glow-primary">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-base font-semibold tracking-tight text-balance">{title}</h3>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
      {actionLabel && (
        <Button
          onClick={onAction}
          className="mt-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {actionLabel}
        </Button>
      )}
    </motion.div>
  )
}
