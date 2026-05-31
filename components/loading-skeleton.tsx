import { cn } from "@/lib/utils"

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-secondary/60",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite]",
        "before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent",
        className,
      )}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <Shimmer className="h-11 w-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-3.5 w-1/2" />
          <Shimmer className="h-3 w-3/4" />
        </div>
      </div>
      <Shimmer className="mt-4 h-2.5 w-full" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      <div className="grid grid-cols-2 gap-3">
        <Shimmer className="h-24 rounded-2xl" />
        <Shimmer className="h-24 rounded-2xl" />
      </div>
      <CardSkeleton />
      <CardSkeleton />
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export { Shimmer }
