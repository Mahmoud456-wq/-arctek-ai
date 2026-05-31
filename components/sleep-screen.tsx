"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Moon,
  Sun,
  Clock,
  Settings,
  Plus,
  X,
  Star,
  Bell,
  Vibrate,
  Pencil,
  Sparkles,
  ChevronRight,
  Bed,
  Activity,
  Gauge,
  TrendingDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ types */

type Alarm = {
  id: string
  time: string // "06:00"
  meridiem: "AM" | "PM"
  label: string
  days: boolean[] // Mon..Sun
  snooze: boolean
  vibrate: boolean
  ringtone: string
  snoozeDuration: number
  enabled: boolean
}

type SleepNight = {
  day: string
  hours: number
  score: number // 0-100, -1 = no data
}

/* ------------------------------------------------------------------ data */

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"]
const RINGTONES = ["Aurora", "Tide", "Pulse"]
const SNOOZE_OPTIONS = [5, 10, 15]
const TODAY_INDEX = 6

const WEEK_SLEEP: SleepNight[] = [
  { day: "M", hours: 7.2, score: 81 },
  { day: "T", hours: 6.4, score: 70 },
  { day: "W", hours: 5.5, score: 58 },
  { day: "T", hours: 6.8, score: 74 },
  { day: "F", hours: 7.8, score: 88 },
  { day: "S", hours: 8.3, score: 92 },
  { day: "S", hours: 6.5, score: 72 },
]

const SCORE = 72
const AVG_HOURS = (WEEK_SLEEP.reduce((a, b) => a + b.hours, 0) / WEEK_SLEEP.length).toFixed(1)

function hoursColor(h: number) {
  if (h < 6) return "from-red-500 to-red-400"
  if (h < 7) return "from-yellow-500 to-yellow-400"
  if (h < 8) return "from-emerald-500 to-emerald-400"
  return "from-primary to-accent"
}

function scoreColor(s: number) {
  if (s < 0) return "bg-secondary"
  if (s < 60) return "bg-red-500/70"
  if (s < 75) return "bg-yellow-500/70"
  if (s < 88) return "bg-emerald-500/70"
  return "bg-gradient-to-br from-primary to-accent"
}

/* build a month of pseudo data (deterministic, no Math.random for hydration safety) */
const MONTH_DAYS: number[] = Array.from({ length: 35 }, (_, i) => {
  if (i < 3 || i > 31) return -1 // padding / no data
  const seed = (i * 37) % 100
  if (seed < 12) return -1
  return 45 + ((i * 17 + 23) % 55)
})

/* ------------------------------------------------------------------ screen */

export function SleepScreen() {
  const [alarms, setAlarms] = useState<Alarm[]>([
    {
      id: "a1",
      time: "06:00",
      meridiem: "AM",
      label: "Wake up",
      days: [true, true, true, true, true, false, false],
      snooze: true,
      vibrate: true,
      ringtone: "Aurora",
      snoozeDuration: 10,
      enabled: true,
    },
  ])
  const [smartAlarmOn, setSmartAlarmOn] = useState(true)
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null)
  const [addingAlarm, setAddingAlarm] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [selectedNight, setSelectedNight] = useState<number | null>(null)

  const updateAlarm = (id: string, patch: Partial<Alarm>) =>
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))

  const saveAlarm = (alarm: Alarm) => {
    setAlarms((prev) => {
      const exists = prev.some((a) => a.id === alarm.id)
      return exists ? prev.map((a) => (a.id === alarm.id ? alarm : a)) : [...prev, alarm]
    })
    toast.success("Alarm saved")
  }

  const deleteAlarm = (id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id))
    setEditingAlarm(null)
    toast("Alarm removed")
  }

  return (
    <div className="space-y-6">
      {/* header */}
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Moon className="h-6 w-6 text-accent" aria-hidden="true" />
          Sleep
        </h1>
        <button
          type="button"
          onClick={() => toast("Sleep settings")}
          aria-label="Sleep settings"
          className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-foreground"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <ScoreCard />

      <SmartAlarmSection
        alarms={alarms}
        smartOn={smartAlarmOn}
        onToggleSmart={setSmartAlarmOn}
        onUpdate={updateAlarm}
        onEdit={setEditingAlarm}
        onAdd={() => setAddingAlarm(true)}
      />

      <LogSleepCard onOpen={() => setLogOpen(true)} />

      <WeeklyChart />

      <AriaInsight />

      <StatsRow />

      <MonthlyCalendar onSelect={setSelectedNight} selected={selectedNight} />

      {/* sheets */}
      <SleepLogSheet open={logOpen} onClose={() => setLogOpen(false)} />
      <AlarmSheet
        alarm={editingAlarm}
        open={!!editingAlarm}
        onClose={() => setEditingAlarm(null)}
        onSave={saveAlarm}
        onDelete={deleteAlarm}
      />
      <AlarmSheet
        alarm={null}
        open={addingAlarm}
        onClose={() => setAddingAlarm(false)}
        onSave={saveAlarm}
      />
    </div>
  )
}

/* ------------------------------------------------------------ score card */

function ScoreCard() {
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (SCORE / 100) * circumference

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-6"
    >
      <div className="flex flex-col items-center">
        <div className="relative h-44 w-44">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
            <defs>
              <linearGradient id="sleepRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(258 90% 66%)" />
                <stop offset="100%" stopColor="hsl(189 94% 43%)" />
              </linearGradient>
            </defs>
            <circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(240 6% 18%)" strokeWidth="12" />
            <motion.circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="url(#sleepRing)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tracking-tight">{SCORE}</span>
            <span className="text-xs text-muted-foreground">out of 100</span>
            <span className="mt-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
              Good Sleep
            </span>
          </div>
        </div>

        <div className="mt-6 grid w-full grid-cols-3 gap-2">
          <MiniStat icon={Clock} label="Duration" value="6.5h" tint="text-accent" />
          <MiniStat icon={Moon} label="Bedtime" value="11:30 PM" tint="text-primary" />
          <MiniStat icon={Sun} label="Wake" value="6:00 AM" tint="text-yellow-300" />
        </div>

        <button
          type="button"
          onClick={() => toast("Full sleep report")}
          className="mt-5 flex items-center gap-1 text-sm font-medium text-accent"
        >
          View full report
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  )
}

function MiniStat({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: typeof Clock
  label: string
  value: string
  tint: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-secondary/40 py-3">
      <Icon className={cn("h-4 w-4", tint)} aria-hidden="true" />
      <span className="text-sm font-bold tracking-tight">{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  )
}

/* --------------------------------------------------------- smart alarm */

function SmartAlarmSection({
  alarms,
  smartOn,
  onToggleSmart,
  onUpdate,
  onEdit,
  onAdd,
}: {
  alarms: Alarm[]
  smartOn: boolean
  onToggleSmart: (v: boolean) => void
  onUpdate: (id: string, patch: Partial<Alarm>) => void
  onEdit: (a: Alarm) => void
  onAdd: () => void
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight">Smart Alarm</h2>
        <Toggle on={smartOn} onChange={onToggleSmart} label="Smart alarm" />
      </div>

      <div className="space-y-3">
        {alarms.map((alarm) => (
          <div key={alarm.id} className="glass rounded-2xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight tabular-nums">{alarm.time}</span>
                  <span className="text-sm font-medium text-muted-foreground">{alarm.meridiem}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{alarm.label}</p>
              </div>
              <Toggle
                on={alarm.enabled}
                onChange={(v) => onUpdate(alarm.id, { enabled: v })}
                label="Alarm enabled"
              />
            </div>

            <div className="mt-3 flex gap-1.5">
              {DAY_LETTERS.map((d, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-medium",
                    alarm.days[i]
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary/50 text-muted-foreground",
                  )}
                >
                  {d}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-4 border-t border-white/5 pt-3">
              <MiniToggle
                icon={Clock}
                label="Snooze"
                on={alarm.snooze}
                onChange={(v) => onUpdate(alarm.id, { snooze: v })}
              />
              <MiniToggle
                icon={Vibrate}
                label="Vibrate"
                on={alarm.vibrate}
                onChange={(v) => onUpdate(alarm.id, { vibrate: v })}
              />
              <button
                type="button"
                onClick={() => onEdit(alarm)}
                className="ml-auto flex items-center gap-1.5 rounded-lg bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={onAdd}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Alarm
        </button>
      </div>
    </section>
  )
}

function MiniToggle({
  icon: Icon,
  label,
  on,
  onChange,
}: {
  icon: typeof Clock
  label: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium transition-colors",
        on ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className={cn("h-4 w-4", on ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
      {label}
    </button>
  )
}

/* --------------------------------------------------------- log sleep card */

function LogSleepCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="glass flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-colors hover:bg-white/[0.06]"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20">
        <Bed className="h-6 w-6 text-accent" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold">Log Last Night&apos;s Sleep</p>
        <p className="text-xs text-muted-foreground">Tap to record bedtime, wake & quality</p>
      </div>
      <div className="flex items-center gap-1 text-muted-foreground">
        <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
        <Sun className="h-4 w-4 text-yellow-300" aria-hidden="true" />
      </div>
    </button>
  )
}

/* --------------------------------------------------------- weekly chart */

function WeeklyChart() {
  const maxHours = 10
  return (
    <section className="glass rounded-2xl p-4">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight">This Week</h2>
        <span className="text-xs text-muted-foreground">
          Avg <span className="font-semibold text-foreground">{AVG_HOURS}h</span>
        </span>
      </div>

      <div className="relative mt-4 flex justify-between gap-2">
        {WEEK_SLEEP.map((night, i) => {
          const isToday = i === TODAY_INDEX
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 w-full items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(night.hours / maxHours) * 100}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                  className={cn(
                    "w-full rounded-t-lg bg-gradient-to-t",
                    hoursColor(night.hours),
                    isToday && "ring-2 ring-white/40",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-[11px]",
                  isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {night.day}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
        <LegendDot className="bg-red-400" label="<6h" />
        <LegendDot className="bg-yellow-400" label="6-7h" />
        <LegendDot className="bg-emerald-400" label="7-8h" />
        <LegendDot className="bg-primary" label="8h+" />
      </div>
    </section>
  )
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={cn("h-2 w-2 rounded-full", className)} aria-hidden="true" />
      {label}
    </span>
  )
}

/* --------------------------------------------------------- aria insight */

function AriaInsight() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-gradient-to-br from-primary to-accent p-px"
    >
      <div className="glass-strong rounded-3xl p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-gradient">ARIA Insight</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-foreground/90 text-pretty">
          You&apos;ve slept under 7h for 4 days straight. Your cognitive performance may be reduced by{" "}
          <span className="font-semibold text-foreground">23%</span>. Target bedtime:{" "}
          <span className="font-semibold text-accent">10:45 PM</span> tonight.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              toast.success("Bedtime reminder set for 10:45 PM")
              setDismissed(true)
            }}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2 text-xs font-semibold text-primary-foreground glow-primary"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            Set Reminder
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-xl bg-secondary/60 px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Dismiss
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* --------------------------------------------------------- stats row */

function StatsRow() {
  const stats = [
    { icon: Clock, label: "Avg Duration", value: "6.8h", tint: "text-accent" },
    { icon: Star, label: "Avg Quality", value: "3.8/5", tint: "text-yellow-300" },
    { icon: TrendingDown, label: "Sleep Debt", value: "-4.2h", tint: "text-red-400" },
    { icon: Gauge, label: "Consistency", value: "71%", tint: "text-primary" },
  ]
  return (
    <section className="grid grid-cols-2 gap-2.5">
      {stats.map((s, i) => {
        const Icon = s.icon
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-3.5"
          >
            <Icon className={cn("h-4 w-4", s.tint)} aria-hidden="true" />
            <p className="mt-2 text-lg font-bold tracking-tight">{s.value}</p>
            <p className="text-[11px] text-muted-foreground">{s.label}</p>
          </motion.div>
        )
      })}
    </section>
  )
}

/* --------------------------------------------------------- monthly calendar */

function MonthlyCalendar({
  onSelect,
  selected,
}: {
  onSelect: (i: number | null) => void
  selected: number | null
}) {
  return (
    <section className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2">
        <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
        <h2 className="text-sm font-semibold tracking-tight">This Month</h2>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {DAY_LETTERS.map((d, i) => (
          <span key={i} className="text-center text-[10px] text-muted-foreground">
            {d}
          </span>
        ))}
        {MONTH_DAYS.map((score, i) => (
          <button
            key={i}
            type="button"
            disabled={score < 0}
            onClick={() => {
              onSelect(i)
              toast(`Sleep score ${score} on this night`)
            }}
            aria-label={score < 0 ? "No data" : `Sleep score ${score}`}
            className={cn(
              "aspect-square rounded-md transition-transform",
              scoreColor(score),
              selected === i && "ring-2 ring-white/70",
              score >= 0 && "hover:scale-110",
            )}
          />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
        <LegendDot className="bg-emerald-500/70" label="Great" />
        <LegendDot className="bg-yellow-500/70" label="OK" />
        <LegendDot className="bg-red-500/70" label="Poor" />
        <LegendDot className="bg-secondary" label="No data" />
      </div>
    </section>
  )
}

/* --------------------------------------------------------- sleep log sheet */

function SleepLogSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [bedtime, setBedtime] = useState("23:30")
  const [wake, setWake] = useState("06:00")
  const [quality, setQuality] = useState(4)
  const [notes, setNotes] = useState("")

  const duration = useMemo(() => {
    const [bh, bm] = bedtime.split(":").map(Number)
    const [wh, wm] = wake.split(":").map(Number)
    let mins = wh * 60 + wm - (bh * 60 + bm)
    if (mins < 0) mins += 24 * 60
    return (mins / 60).toFixed(1)
  }, [bedtime, wake])

  return (
    <Sheet open={open} onClose={onClose} title="Log Sleep">
      <SheetLabel>Bedtime</SheetLabel>
      <TimeInput value={bedtime} onChange={setBedtime} icon={Moon} />

      <SheetLabel>Wake time</SheetLabel>
      <TimeInput value={wake} onChange={setWake} icon={Sun} />

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-secondary/40 px-4 py-3">
        <span className="text-sm text-muted-foreground">Duration</span>
        <span className="text-lg font-bold text-gradient">{duration}h</span>
      </div>

      <SheetLabel>Quality</SheetLabel>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setQuality(n)}
            aria-label={`${n} stars`}
          >
            <Star
              className={cn(
                "h-8 w-8 transition-colors",
                n <= quality ? "fill-yellow-300 text-yellow-300" : "text-muted-foreground/40",
              )}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

      <SheetLabel>Notes</SheetLabel>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="How did you feel? (optional)"
        rows={3}
        className="w-full resize-none rounded-xl border border-white/10 bg-secondary/40 px-3.5 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/40"
      />

      <button
        type="button"
        onClick={() => {
          toast.success("Sleep log saved")
          onClose()
        }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3.5 text-sm font-semibold text-primary-foreground glow-primary"
      >
        Save Sleep Log
      </button>
    </Sheet>
  )
}

/* --------------------------------------------------------- alarm sheet */

function emptyAlarm(): Alarm {
  return {
    id: `a${Date.now()}`,
    time: "07:00",
    meridiem: "AM",
    label: "Alarm",
    days: [false, false, false, false, false, false, false],
    snooze: true,
    vibrate: true,
    ringtone: "Aurora",
    snoozeDuration: 10,
    enabled: true,
  }
}

function AlarmSheet({
  alarm,
  open,
  onClose,
  onSave,
  onDelete,
}: {
  alarm: Alarm | null
  open: boolean
  onClose: () => void
  onSave: (a: Alarm) => void
  onDelete?: (id: string) => void
}) {
  const [draft, setDraft] = useState<Alarm>(emptyAlarm())

  // sync draft when opening
  const [lastOpen, setLastOpen] = useState(false)
  if (open && !lastOpen) {
    setDraft(alarm ?? emptyAlarm())
    setLastOpen(true)
  }
  if (!open && lastOpen) setLastOpen(false)

  const update = (patch: Partial<Alarm>) => setDraft((d) => ({ ...d, ...patch }))
  const toggleDay = (i: number) =>
    setDraft((d) => ({ ...d, days: d.days.map((v, idx) => (idx === i ? !v : v)) }))

  const time24 = `${draft.time}` // input type=time uses 24h; convert for display on save
  const handleTimeChange = (val: string) => {
    const [h, m] = val.split(":").map(Number)
    const meridiem = h >= 12 ? "PM" : "AM"
    const h12 = h % 12 === 0 ? 12 : h % 12
    update({ time: `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")}`, meridiem })
  }

  return (
    <Sheet open={open} onClose={onClose} title={alarm ? "Edit Alarm" : "New Alarm"}>
      <SheetLabel>Time</SheetLabel>
      <div className="flex items-center justify-center rounded-2xl bg-secondary/40 py-6">
        <input
          type="time"
          defaultValue="07:00"
          onChange={(e) => handleTimeChange(e.target.value)}
          aria-label="Alarm time"
          className="bg-transparent text-center text-4xl font-bold tracking-tight tabular-nums outline-none [color-scheme:dark]"
        />
      </div>

      <SheetLabel>Repeat</SheetLabel>
      <div className="flex gap-1.5">
        {DAY_LETTERS.map((d, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggleDay(i)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-colors",
              draft.days[i]
                ? "bg-primary/20 text-primary"
                : "bg-secondary/50 text-muted-foreground",
            )}
          >
            {d}
          </button>
        ))}
      </div>

      <SheetLabel>Label</SheetLabel>
      <input
        value={draft.label}
        onChange={(e) => update({ label: e.target.value })}
        placeholder="Alarm name"
        className="w-full rounded-xl border border-white/10 bg-secondary/40 px-3.5 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/40"
      />

      <SheetLabel>Ringtone</SheetLabel>
      <div className="flex flex-wrap gap-2">
        {RINGTONES.map((r) => (
          <Chip key={r} active={draft.ringtone === r} onClick={() => update({ ringtone: r })}>
            {r}
          </Chip>
        ))}
      </div>

      <SheetLabel>Snooze duration</SheetLabel>
      <div className="flex flex-wrap gap-2">
        {SNOOZE_OPTIONS.map((s) => (
          <Chip
            key={s}
            active={draft.snoozeDuration === s}
            onClick={() => update({ snoozeDuration: s })}
          >
            {s} min
          </Chip>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary/40 px-4 py-3">
        <span className="flex items-center gap-2 text-sm">
          <Vibrate className="h-4 w-4 text-primary" aria-hidden="true" />
          Vibrate
        </span>
        <Toggle on={draft.vibrate} onChange={(v) => update({ vibrate: v })} label="Vibrate" />
      </div>

      <button
        type="button"
        onClick={() => {
          onSave(draft)
          onClose()
        }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3.5 text-sm font-semibold text-primary-foreground glow-primary"
      >
        Save Alarm
      </button>

      {alarm && onDelete && (
        <button
          type="button"
          onClick={() => onDelete(alarm.id)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
        >
          Delete Alarm
        </button>
      )}
    </Sheet>
  )
}

/* ------------------------------------------------------------------ shared UI */

function TimeInput({
  value,
  onChange,
  icon: Icon,
}: {
  value: string
  onChange: (v: string) => void
  icon: typeof Moon
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-secondary/40 px-4 py-3">
      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Time"
        className="flex-1 bg-transparent text-lg font-semibold tabular-nums outline-none [color-scheme:dark]"
      />
    </div>
  )
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-6 w-11 rounded-full transition-colors",
        on ? "bg-gradient-to-r from-primary to-accent" : "bg-secondary",
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm",
          on ? "right-0.5" : "left-0.5",
        )}
      />
    </button>
  )
}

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
            <div className="sticky top-0 z-10 flex justify-center bg-transparent pt-3">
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
