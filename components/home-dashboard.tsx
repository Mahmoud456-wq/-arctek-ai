"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Moon,
  Zap,
  CheckCircle2,
  Flame,
  Plus,
  ChevronRight,
  Droplets,
  Activity,
  BookOpen,
  Brain,
  Pill,
  Play,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 0.99] } },
}

const MotionSection = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => (
  <motion.section variants={item} className={className}>
    {children}
  </motion.section>
)

export function HomeDashboard({ userName = "Alex" }: { userName?: string }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <AiInsightCard userName={userName} />
      <StatsRow />
      <TasksPreview />
      <HabitsToday />
      <SleepSummary />
      <FocusQuickStart />
      <WeeklyChart />
    </motion.div>
  )
}

/* 1. AI Daily Insight ----------------------------------------------------- */

function AiInsightCard({ userName }: { userName: string }) {
  const [todayDate, setTodayDate] = useState("")

  useEffect(() => {
    setTodayDate(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    )
  }, [])

  return (
    <MotionSection>
      <div className="rounded-3xl bg-gradient-to-br from-primary via-accent to-primary p-px glow-primary">
        <div className="glass-strong rounded-[calc(1.5rem-1px)] p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary glow-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-emerald-400"
                aria-hidden="true"
              />
              <span className="sr-only">ARIA online</span>
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight">Good morning, {userName}</p>
              <p className="text-xs text-muted-foreground">{todayDate}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-foreground/90">
            You slept <span className="font-semibold text-accent">6.5h</span> last night. Your
            productivity peak is in <span className="font-semibold text-primary">2 hours</span>.{" "}
            <span className="font-semibold text-foreground">3 tasks</span> need attention.
          </p>
        </div>
      </div>
    </MotionSection>
  )
}

/* 2. Stats Row ------------------------------------------------------------ */

const STATS: {
  label: string
  value: string
  icon: LucideIcon
  tint: string
  ring: string
}[] = [
  { label: "Sleep Score", value: "72", icon: Moon, tint: "text-sky-400", ring: "bg-sky-400/15" },
  { label: "Productivity", value: "85%", icon: Zap, tint: "text-primary", ring: "bg-primary/15" },
  { label: "Habits", value: "4/6", icon: CheckCircle2, tint: "text-emerald-400", ring: "bg-emerald-400/15" },
  { label: "Focus", value: "2.5h", icon: Flame, tint: "text-orange-400", ring: "bg-orange-400/15" },
]

function StatsRow() {
  return (
    <MotionSection>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {STATS.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="glass min-w-[120px] flex-1 rounded-2xl p-4"
            >
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", stat.ring, stat.tint)}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          )
        })}
      </div>
    </MotionSection>
  )
}

/* 3. Today's Tasks -------------------------------------------------------- */

type Task = { id: string; title: string; priority: "High" | "Medium" | "Low"; time: string }

const PRIORITY_COLOR: Record<Task["priority"], string> = {
  High: "bg-destructive",
  Medium: "bg-orange-400",
  Low: "bg-emerald-400",
}

const INITIAL_TASKS: Task[] = [
  { id: "t1", title: "Review project proposal", priority: "High", time: "30 min" },
  { id: "t2", title: "Team standup meeting", priority: "Medium", time: "15 min" },
  { id: "t3", title: "Read 20 pages", priority: "Low", time: "25 min" },
]

function TasksPreview() {
  const [done, setDone] = useState<Record<string, boolean>>({})

  const toggle = (id: string) => {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      if (next[id]) toast.success("Task completed")
      return next
    })
  }

  return (
    <MotionSection>
      <SectionHeader title="Today's Tasks" action="See all" onAction={() => toast("Opening tasks")} />
      <div className="glass rounded-2xl p-1.5">
        {INITIAL_TASKS.map((task) => {
          const isDone = done[task.id]
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => toggle(task.id)}
              className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-white/5"
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  isDone ? "border-primary bg-primary" : "border-white/20 bg-transparent",
                )}
              >
                {isDone && <CheckCircle2 className="h-4 w-4 text-primary-foreground" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate text-sm font-medium",
                    isDone && "text-muted-foreground line-through",
                  )}
                >
                  {task.title}
                </span>
                <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_COLOR[task.priority])} aria-hidden="true" />
                    {task.priority}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{task.time}</span>
                </span>
              </span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => toast("Add a task")}
          className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/10 p-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add task
        </button>
      </div>
    </MotionSection>
  )
}

/* 4. Habits Today --------------------------------------------------------- */

const HABITS: { id: string; name: string; icon: LucideIcon; done: boolean }[] = [
  { id: "h1", name: "Water", icon: Droplets, done: true },
  { id: "h2", name: "Exercise", icon: Activity, done: true },
  { id: "h3", name: "Reading", icon: BookOpen, done: true },
  { id: "h4", name: "Meditate", icon: Brain, done: true },
  { id: "h5", name: "Vitamins", icon: Pill, done: false },
  { id: "h6", name: "Sleep", icon: Moon, done: false },
]

function HabitsToday() {
  const [habits, setHabits] = useState(HABITS)
  const completed = habits.filter((h) => h.done).length

  const toggle = (id: string) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)))

  return (
    <MotionSection>
      <SectionHeader title="Habits" badge={`${completed} of ${habits.length}`} />
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {habits.map((habit) => {
          const Icon = habit.icon
          return (
            <button
              key={habit.id}
              type="button"
              onClick={() => toggle(habit.id)}
              className="flex w-[68px] shrink-0 flex-col items-center gap-2"
            >
              <span
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-2xl border transition-all",
                  habit.done
                    ? "border-primary/50 bg-primary text-primary-foreground glow-primary"
                    : "glass border-white/10 text-muted-foreground",
                )}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  habit.done ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {habit.name}
              </span>
            </button>
          )
        })}
      </div>
    </MotionSection>
  )
}

/* 5. Sleep Summary -------------------------------------------------------- */

function SleepSummary() {
  const score = 72
  return (
    <MotionSection>
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/15 text-sky-400">
              <Moon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-semibold tracking-tight">Last Night&apos;s Sleep</h2>
          </div>
          <button
            type="button"
            onClick={() => toast("Opening sleep details")}
            className="flex items-center gap-0.5 text-xs font-medium text-accent"
          >
            View details
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-end justify-between text-xs text-muted-foreground">
          <span>Bedtime <span className="font-semibold text-foreground">11:30 PM</span></span>
          <span>Wake <span className="font-semibold text-foreground">6:00 AM</span></span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "81%" }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-accent"
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">6h 30m duration</span>
          <span className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-sky-400">{score}</span>
            <span className="text-xs text-muted-foreground">/100</span>
          </span>
        </div>
      </div>
    </MotionSection>
  )
}

/* 6. Focus Quick Start ---------------------------------------------------- */

const DURATIONS = [25, 45, 60]

function FocusQuickStart() {
  const [selected, setSelected] = useState(25)

  return (
    <MotionSection>
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-400/15 text-orange-400">
            <Flame className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight">Focus Session</h2>
        </div>

        <div className="mt-4 flex gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelected(d)}
              className={cn(
                "flex-1 rounded-xl border py-2 text-sm font-semibold transition-all",
                selected === d
                  ? "border-primary/50 bg-primary/15 text-foreground"
                  : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {d} min
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toast.success(`${selected} min focus session started`)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-primary-foreground glow-primary transition-transform active:scale-[0.98]"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          Start Focus Session
        </button>
      </div>
    </MotionSection>
  )
}

/* 7. Weekly Chart --------------------------------------------------------- */

const WEEK = [
  { day: "M", score: 62 },
  { day: "T", score: 78 },
  { day: "W", score: 54 },
  { day: "T", score: 88 },
  { day: "F", score: 70 },
  { day: "S", score: 45 },
  { day: "S", score: 85 },
]
const TODAY_INDEX = 6

function WeeklyChart() {
  const avg = Math.round(WEEK.reduce((sum, d) => sum + d.score, 0) / WEEK.length)
  return (
    <MotionSection>
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight">This Week</h2>
          <span className="text-xs text-muted-foreground">
            Avg <span className="font-semibold text-foreground">{avg}</span>
          </span>
        </div>
        <div className="mt-4 flex justify-between gap-2">
          {WEEK.map((d, i) => {
            const isToday = i === TODAY_INDEX
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-28 w-full items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${d.score}%` }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                    className={cn(
                      "w-full rounded-t-lg",
                      isToday
                        ? "bg-gradient-to-t from-primary to-accent glow-primary"
                        : "bg-secondary",
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "text-[11px]",
                    isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {d.day}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </MotionSection>
  )
}

/* Shared section header --------------------------------------------------- */

function SectionHeader({
  title,
  action,
  badge,
  onAction,
}: {
  title: string
  action?: string
  badge?: string
  onAction?: () => void
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-0.5 text-xs font-medium text-accent"
        >
          {action}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      {badge && <span className="text-xs font-medium text-muted-foreground">{badge}</span>}
    </div>
  )
}
