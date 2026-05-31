"use client"

import { useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Plus,
  X,
  Flame,
  Check,
  Droplets,
  Dumbbell,
  BookOpen,
  Brain,
  Pill,
  Moon,
  Sparkles,
  TrendingUp,
  Trophy,
  Target,
  CalendarCheck,
  Heart,
  Sun,
  Coffee,
  Music,
  PenLine,
  Code,
  Bike,
  Apple,
  GlassWater,
  Leaf,
  Smile,
  Phone,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ types */

type IconKey = keyof typeof ICONS
type Frequency = "Daily" | "Weekdays" | "Weekends" | "Custom"

type Habit = {
  id: string
  name: string
  icon: IconKey
  color: ColorKey
  streak: number
  rate: number
  frequency: Frequency
  reminder: string
  /** last 7 days, oldest -> today */
  week: boolean[]
  completed: boolean
  /** 30-day completion series for stats (0/1) */
  history: number[]
}

/* --------------------------------------------------------------- constants */

const ICONS = {
  droplets: Droplets,
  dumbbell: Dumbbell,
  book: BookOpen,
  brain: Brain,
  pill: Pill,
  moon: Moon,
  heart: Heart,
  sun: Sun,
  coffee: Coffee,
  music: Music,
  pen: PenLine,
  code: Code,
  bike: Bike,
  apple: Apple,
  water: GlassWater,
  leaf: Leaf,
  smile: Smile,
  phone: Phone,
  wallet: Wallet,
  target: Target,
} as const

const COLORS = {
  purple: { ring: "text-primary", bg: "bg-primary/15", fill: "bg-primary", glow: "shadow-[0_0_16px_-2px_var(--primary)]" },
  cyan: { ring: "text-accent", bg: "bg-accent/15", fill: "bg-accent", glow: "shadow-[0_0_16px_-2px_var(--accent)]" },
  blue: { ring: "text-sky-400", bg: "bg-sky-400/15", fill: "bg-sky-400", glow: "shadow-[0_0_16px_-2px_#38bdf8]" },
  green: { ring: "text-emerald-400", bg: "bg-emerald-400/15", fill: "bg-emerald-400", glow: "shadow-[0_0_16px_-2px_#34d399]" },
  orange: { ring: "text-orange-400", bg: "bg-orange-400/15", fill: "bg-orange-400", glow: "shadow-[0_0_16px_-2px_#fb923c]" },
  pink: { ring: "text-pink-400", bg: "bg-pink-400/15", fill: "bg-pink-400", glow: "shadow-[0_0_16px_-2px_#f472b6]" },
  yellow: { ring: "text-yellow-400", bg: "bg-yellow-400/15", fill: "bg-yellow-400", glow: "shadow-[0_0_16px_-2px_#facc15]" },
  red: { ring: "text-red-400", bg: "bg-red-400/15", fill: "bg-red-400", glow: "shadow-[0_0_16px_-2px_#f87171]" },
} as const

type ColorKey = keyof typeof COLORS

const FREQUENCIES: Frequency[] = ["Daily", "Weekdays", "Weekends", "Custom"]
const REMINDER_TIMES = ["7:00 AM", "8:00 AM", "12:00 PM", "6:00 PM", "8:00 PM", "10:00 PM"]
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"]

function makeHistory(rate: number) {
  return Array.from({ length: 30 }, () => (Math.random() < rate / 100 ? 1 : 0))
}

const INITIAL_HABITS: Habit[] = [
  {
    id: "1",
    name: "Drink 8 glasses of water",
    icon: "droplets",
    color: "blue",
    streak: 21,
    rate: 94,
    frequency: "Daily",
    reminder: "8:00 AM",
    week: [true, true, true, true, true, true, true],
    completed: true,
    history: makeHistory(94),
  },
  {
    id: "2",
    name: "Exercise 30 minutes",
    icon: "dumbbell",
    color: "orange",
    streak: 14,
    rate: 87,
    frequency: "Daily",
    reminder: "7:00 AM",
    week: [true, false, true, true, true, true, true],
    completed: true,
    history: makeHistory(87),
  },
  {
    id: "3",
    name: "Read 20 pages",
    icon: "book",
    color: "purple",
    streak: 8,
    rate: 73,
    frequency: "Daily",
    reminder: "8:00 PM",
    week: [true, true, false, true, true, true, false],
    completed: false,
    history: makeHistory(73),
  },
  {
    id: "4",
    name: "Meditate 10 minutes",
    icon: "brain",
    color: "cyan",
    streak: 5,
    rate: 60,
    frequency: "Daily",
    reminder: "7:00 AM",
    week: [false, true, true, false, true, true, false],
    completed: false,
    history: makeHistory(60),
  },
  {
    id: "5",
    name: "Take vitamins",
    icon: "pill",
    color: "green",
    streak: 30,
    rate: 98,
    frequency: "Daily",
    reminder: "8:00 AM",
    week: [true, true, true, true, true, true, true],
    completed: true,
    history: makeHistory(98),
  },
  {
    id: "6",
    name: "Sleep before midnight",
    icon: "moon",
    color: "pink",
    streak: 3,
    rate: 65,
    frequency: "Daily",
    reminder: "10:00 PM",
    week: [true, false, true, false, true, true, false],
    completed: false,
    history: makeHistory(65),
  },
]

let idSeed = 100
const nextId = () => String(++idSeed)

/* -------------------------------------------------------------- main screen */

export function HabitsScreen() {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS)
  const [addOpen, setAddOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [statsId, setStatsId] = useState<string | null>(null)
  const [insightDismissed, setInsightDismissed] = useState(false)

  const completedCount = habits.filter((h) => h.completed).length
  const total = habits.length
  const pct = total ? Math.round((completedCount / total) * 100) : 0
  const overallStreak = useMemo(
    () => (habits.length ? Math.max(...habits.map((h) => h.streak)) : 0),
    [habits],
  )

  // completed habits sink to the bottom, dimmed
  const orderedHabits = useMemo(() => {
    return [...habits].sort((a, b) => Number(a.completed) - Number(b.completed))
  }, [habits])

  const statsHabit = habits.find((h) => h.id === statsId) ?? null
  const editHabit = habits.find((h) => h.id === editId) ?? null

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h
        const completed = !h.completed
        const week = [...h.week]
        week[week.length - 1] = completed
        if (completed) toast.success(`${h.name.split(" ").slice(0, 2).join(" ")} done`)
        return {
          ...h,
          completed,
          week,
          streak: completed ? h.streak + 1 : Math.max(0, h.streak - 1),
        }
      }),
    )
  }

  const addHabit = (data: {
    name: string
    icon: IconKey
    color: ColorKey
    frequency: Frequency
    reminder: string
  }) => {
    setHabits((prev) => [
      ...prev,
      {
        id: nextId(),
        name: data.name,
        icon: data.icon,
        color: data.color,
        streak: 0,
        rate: 0,
        frequency: data.frequency,
        reminder: data.reminder,
        week: [false, false, false, false, false, false, false],
        completed: false,
        history: makeHistory(0),
      },
    ])
    setAddOpen(false)
    toast.success("Habit created")
  }

  const updateHabit = (id: string, patch: Partial<Habit>) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)))

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id))
    setEditId(null)
    toast("Habit removed")
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Habits</h1>
          <span className="flex items-center gap-1 rounded-full bg-orange-400/15 px-2 py-0.5 text-xs font-semibold text-orange-300">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {overallStreak} days
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          aria-label="Add habit"
          className="glass flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>

      {/* Daily progress */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">
            Today: <span className="text-foreground">{completedCount}</span>
            <span className="text-muted-foreground"> of {total} completed</span>
          </span>
          <span className="font-bold text-gradient">{pct}%</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      {/* Habit list */}
      {habits.length === 0 ? (
        <HabitsEmpty onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {orderedHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={() => toggleHabit(habit.id)}
                onEdit={() => setEditId(habit.id)}
                onOpenStats={() => setStatsId(habit.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ARIA insight */}
      <AnimatePresence>
        {!insightDismissed && habits.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="rounded-2xl bg-gradient-to-br from-primary to-accent p-px"
          >
            <div className="glass-strong rounded-2xl p-4">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-400" />
                </span>
                <div>
                  <p className="text-sm font-semibold">ARIA Insight</p>
                  <p className="text-[11px] text-muted-foreground">Habit coach</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-pretty text-foreground/90">
                Your reading streak drops on Wednesdays. Complete it before 8 PM tonight to protect
                your 8-day streak.
              </p>
              <button
                type="button"
                onClick={() => setInsightDismissed(true)}
                className="mt-3 rounded-lg bg-secondary/70 px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-secondary"
              >
                Got it
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 mx-auto flex max-w-md justify-end px-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setAddOpen(true)}
          aria-label="Add habit"
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground glow-primary"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Sheets / modals */}
      <AddHabitSheet open={addOpen} onClose={() => setAddOpen(false)} onCreate={addHabit} />
      <EditHabitSheet
        habit={editHabit}
        onClose={() => setEditId(null)}
        onUpdate={updateHabit}
        onDelete={deleteHabit}
      />
      <StatsModal habit={statsHabit} onClose={() => setStatsId(null)} />
    </div>
  )
}

/* ------------------------------------------------------------------ habit card */

function HabitCard({
  habit,
  onToggle,
  onEdit,
  onOpenStats,
}: {
  habit: Habit
  onToggle: () => void
  onEdit: () => void
  onOpenStats: () => void
}) {
  const Icon = ICONS[habit.icon]
  const color = COLORS[habit.color]
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const startPress = () => {
    pressTimer.current = setTimeout(onEdit, 500)
  }
  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: habit.completed ? 0.6 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="glass rounded-2xl p-3.5"
    >
      <div className="flex items-center gap-3">
        {/* icon */}
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            color.bg,
            color.ring,
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        {/* body — tap name opens stats, long-press opens edit */}
        <button
          type="button"
          onClick={onOpenStats}
          onMouseDown={startPress}
          onMouseUp={cancelPress}
          onMouseLeave={cancelPress}
          onTouchStart={startPress}
          onTouchEnd={cancelPress}
          className="min-w-0 flex-1 text-left"
        >
          <p
            className={cn(
              "truncate text-sm font-semibold",
              habit.completed && "text-muted-foreground line-through",
            )}
          >
            {habit.name}
          </p>
          <div className="mt-1 flex items-center gap-2.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1 text-orange-300">
              <Flame className="h-3 w-3" aria-hidden="true" />
              {habit.streak} days
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              {habit.rate}%
            </span>
          </div>
        </button>

        {/* checkbox */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={habit.completed ? "Mark incomplete" : "Mark complete"}
          className="relative shrink-0"
        >
          <motion.span
            whileTap={{ scale: 0.85 }}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors",
              habit.completed
                ? cn("border-transparent text-primary-foreground", color.fill, color.glow)
                : "border-white/20 text-transparent",
            )}
          >
            <AnimatePresence>
              {habit.completed && (
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 600, damping: 16 }}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
          {/* burst ring */}
          <AnimatePresence>
            {habit.completed && (
              <motion.span
                key="burst"
                initial={{ scale: 0.6, opacity: 0.7 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className={cn("absolute inset-0 rounded-full", color.fill)}
                style={{ opacity: 0.4 }}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* weekly heatmap */}
      <div className="mt-3 flex items-center gap-1.5 pl-14">
        {habit.week.map((done, i) => {
          const isToday = i === habit.week.length - 1
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-colors",
                  done ? color.fill : "bg-secondary",
                  isToday && done && color.glow,
                  isToday && !done && "ring-2 ring-primary/40",
                )}
                aria-hidden="true"
              />
              <span className="text-[9px] text-muted-foreground">{DAY_LABELS[i]}</span>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------- add habit sheet */

function AddHabitSheet({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (d: {
    name: string
    icon: IconKey
    color: ColorKey
    frequency: Frequency
    reminder: string
  }) => void
}) {
  const [name, setName] = useState("")
  const [icon, setIcon] = useState<IconKey>("target")
  const [color, setColor] = useState<ColorKey>("purple")
  const [frequency, setFrequency] = useState<Frequency>("Daily")
  const [reminder, setReminder] = useState("8:00 AM")

  const reset = () => {
    setName("")
    setIcon("target")
    setColor("purple")
    setFrequency("Daily")
    setReminder("8:00 AM")
  }

  const submit = () => {
    if (!name.trim()) {
      toast.error("Name your habit")
      return
    }
    onCreate({ name: name.trim(), icon, color, frequency, reminder })
    reset()
  }

  return (
    <Sheet open={open} onClose={onClose} title="New habit">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Habit name"
        className="w-full rounded-xl border border-white/10 bg-secondary/50 px-3 py-2.5 text-sm focus:border-primary/50 focus:outline-none"
      />

      <SheetLabel>Icon</SheetLabel>
      <div className="grid grid-cols-7 gap-2">
        {(Object.keys(ICONS) as IconKey[]).map((key) => {
          const I = ICONS[key]
          const active = icon === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setIcon(key)}
              aria-label={key}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl border transition-all",
                active
                  ? "border-primary/60 bg-primary/15 text-foreground"
                  : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
              )}
            >
              <I className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <SheetLabel>Color</SheetLabel>
      <div className="flex flex-wrap gap-2.5">
        {(Object.keys(COLORS) as ColorKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setColor(key)}
            aria-label={key}
            className={cn(
              "h-8 w-8 rounded-full transition-transform",
              COLORS[key].fill,
              color === key ? "scale-110 ring-2 ring-white/70 ring-offset-2 ring-offset-background" : "opacity-80",
            )}
          />
        ))}
      </div>

      <SheetLabel>Frequency</SheetLabel>
      <div className="flex flex-wrap gap-2">
        {FREQUENCIES.map((f) => (
          <Chip key={f} active={frequency === f} onClick={() => setFrequency(f)}>
            {f}
          </Chip>
        ))}
      </div>

      <SheetLabel>Reminder</SheetLabel>
      <div className="flex flex-wrap gap-2">
        {REMINDER_TIMES.map((t) => (
          <Chip key={t} active={reminder === t} onClick={() => setReminder(t)}>
            {t}
          </Chip>
        ))}
      </div>

      <button
        type="button"
        onClick={submit}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-primary-foreground glow-primary transition-transform active:scale-[0.98]"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Create Habit
      </button>
    </Sheet>
  )
}

/* ------------------------------------------------------------ edit habit sheet */

function EditHabitSheet({
  habit,
  onClose,
  onUpdate,
  onDelete,
}: {
  habit: Habit | null
  onClose: () => void
  onUpdate: (id: string, patch: Partial<Habit>) => void
  onDelete: (id: string) => void
}) {
  return (
    <Sheet open={!!habit} onClose={onClose} title="Edit habit">
      {habit && (
        <>
          <input
            value={habit.name}
            onChange={(e) => onUpdate(habit.id, { name: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-secondary/50 px-3 py-2.5 text-sm focus:border-primary/50 focus:outline-none"
          />

          <SheetLabel>Icon</SheetLabel>
          <div className="grid grid-cols-7 gap-2">
            {(Object.keys(ICONS) as IconKey[]).map((key) => {
              const I = ICONS[key]
              const active = habit.icon === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdate(habit.id, { icon: key })}
                  aria-label={key}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-xl border transition-all",
                    active
                      ? "border-primary/60 bg-primary/15 text-foreground"
                      : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <I className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              )
            })}
          </div>

          <SheetLabel>Color</SheetLabel>
          <div className="flex flex-wrap gap-2.5">
            {(Object.keys(COLORS) as ColorKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onUpdate(habit.id, { color: key })}
                aria-label={key}
                className={cn(
                  "h-8 w-8 rounded-full transition-transform",
                  COLORS[key].fill,
                  habit.color === key
                    ? "scale-110 ring-2 ring-white/70 ring-offset-2 ring-offset-background"
                    : "opacity-80",
                )}
              />
            ))}
          </div>

          <SheetLabel>Frequency</SheetLabel>
          <div className="flex flex-wrap gap-2">
            {FREQUENCIES.map((f) => (
              <Chip key={f} active={habit.frequency === f} onClick={() => onUpdate(habit.id, { frequency: f })}>
                {f}
              </Chip>
            ))}
          </div>

          <SheetLabel>Reminder</SheetLabel>
          <div className="flex flex-wrap gap-2">
            {REMINDER_TIMES.map((t) => (
              <Chip key={t} active={habit.reminder === t} onClick={() => onUpdate(habit.id, { reminder: t })}>
                {t}
              </Chip>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onDelete(habit.id)}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
          >
            Delete habit
          </button>
        </>
      )}
    </Sheet>
  )
}

/* --------------------------------------------------------------- stats modal */

function StatsModal({ habit, onClose }: { habit: Habit | null; onClose: () => void }) {
  const stats = useMemo(() => {
    if (!habit) return null
    const total = habit.history.reduce((a, b) => a + b, 0)
    // longest run of 1s
    let longest = 0
    let run = 0
    for (const d of habit.history) {
      run = d ? run + 1 : 0
      longest = Math.max(longest, run)
    }
    const bestDay = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][
      habit.week.reduce((bi, _, i, arr) => (arr[i] ? i : bi), 0)
    ]
    const prediction = Math.min(98, Math.max(40, habit.rate + (habit.streak > 10 ? 6 : 0)))
    return { total, longest: Math.max(longest, habit.streak), bestDay, prediction }
  }, [habit])

  return (
    <Sheet open={!!habit} onClose={onClose} title={habit?.name ?? "Stats"}>
      {habit && stats && (
        <>
          {/* 30-day bar chart */}
          <SheetLabel>Last 30 days</SheetLabel>
          <div className="flex h-24 items-end gap-[3px]">
            {habit.history.map((d, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: d ? "100%" : "16%" }}
                transition={{ delay: i * 0.012, duration: 0.4 }}
                className={cn(
                  "flex-1 rounded-sm",
                  d ? "bg-gradient-to-t from-primary to-accent" : "bg-secondary",
                )}
              />
            ))}
          </div>

          {/* stat grid */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <StatTile icon={CalendarCheck} label="Total completions" value={`${stats.total}`} tint="text-accent" />
            <StatTile icon={Target} label="Best day" value={stats.bestDay} tint="text-primary" />
            <StatTile icon={Flame} label="Current streak" value={`${habit.streak} days`} tint="text-orange-300" />
            <StatTile icon={Trophy} label="Longest streak" value={`${stats.longest} days`} tint="text-yellow-300" />
          </div>

          {/* ARIA prediction */}
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-primary to-accent p-px">
            <div className="glass-strong flex items-center gap-3 rounded-2xl p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm leading-relaxed text-pretty">
                <span className="font-bold text-gradient">{stats.prediction}% chance</span>{" "}
                <span className="text-foreground/90">you&apos;ll maintain this streak.</span>
              </p>
            </div>
          </div>
        </>
      )}
    </Sheet>
  )
}

function StatTile({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: typeof Flame
  label: string
  value: string
  tint: string
}) {
  return (
    <div className="glass rounded-2xl p-3.5">
      <Icon className={cn("h-4 w-4", tint)} aria-hidden="true" />
      <p className="mt-2 text-lg font-bold tracking-tight">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}

/* --------------------------------------------------------------- empty state */

function HabitsEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Target className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold">No habits yet</h2>
      <p className="mt-1 max-w-[15rem] text-sm text-muted-foreground">
        Build a routine that sticks. Add your first habit and let ARIA keep your streaks alive.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-semibold text-primary-foreground glow-primary"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add your first habit
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ shared UI */

function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="glass-strong fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] max-w-md overflow-y-auto rounded-t-3xl pb-8"
          >
            <div className="sticky top-0 z-10 flex justify-center pt-3">
              <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
            </div>
            <div className="px-5 pt-3">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-tight text-balance">{title}</h2>
                <button type="button" onClick={onClose} aria-label="Close">
                  <X className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </button>
              </div>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
        active
          ? "border-primary/50 bg-primary/15 text-foreground"
          : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

function SheetLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </p>
  )
}
