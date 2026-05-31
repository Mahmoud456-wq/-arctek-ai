"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Flame,
  BarChart3,
  RotateCcw,
  Play,
  Pause,
  SkipForward,
  Music,
  Volume2,
  X,
  Coffee,
  Timer as TimerIcon,
  Zap,
  Brain,
  CheckCircle2,
  CircleDashed,
  Target,
  ListTodo,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ types & data */

type Mode = {
  id: string
  name: string
  work: number // minutes
  break: number // minutes
  icon: typeof TimerIcon
  desc: string
}

const MODES: Mode[] = [
  { id: "pomodoro", name: "Pomodoro", work: 25, break: 5, icon: TimerIcon, desc: "Classic focus rhythm" },
  { id: "deep", name: "Deep Work", work: 50, break: 10, icon: Brain, desc: "Sustained concentration" },
  { id: "flow", name: "Flow State", work: 90, break: 20, icon: Zap, desc: "Maximum immersion" },
]

const TRACKS = ["Lo-fi", "Rain", "White Noise", "Nature"]

const TASK_OPTIONS = [
  "Review project proposal",
  "Team standup",
  "Read 20 pages",
  "Update portfolio",
  "Buy groceries",
]

type SessionRecord = {
  id: string
  when: string
  duration: number // minutes
  type: string
  task: string
  complete: boolean
}

const HISTORY: SessionRecord[] = [
  { id: "h1", when: "Today, 9:15 AM", duration: 50, type: "Deep Work", task: "Review project proposal", complete: true },
  { id: "h2", when: "Today, 11:00 AM", duration: 25, type: "Pomodoro", task: "Team standup", complete: true },
  { id: "h3", when: "Today, 2:30 PM", duration: 30, type: "Pomodoro", task: "Read 20 pages", complete: true },
  { id: "h4", when: "Yesterday, 4:10 PM", duration: 18, type: "Deep Work", task: "Update portfolio", complete: false },
  { id: "h5", when: "Yesterday, 10:05 AM", duration: 50, type: "Deep Work", task: "Design review", complete: true },
  { id: "h6", when: "Mon, 3:40 PM", duration: 90, type: "Flow State", task: "Write report", complete: true },
  { id: "h7", when: "Mon, 9:30 AM", duration: 25, type: "Pomodoro", task: "Inbox zero", complete: true },
]

const WEEK_FOCUS = [
  { day: "M", hours: 2.5 },
  { day: "T", hours: 1.8 },
  { day: "W", hours: 3.2 },
  { day: "T", hours: 2.1 },
  { day: "F", hours: 1.75 },
  { day: "S", hours: 0.5 },
  { day: "S", hours: 1.75 },
]
const TODAY_INDEX = 6
const WEEK_MAX = Math.max(...WEEK_FOCUS.map((d) => d.hours))

/* ------------------------------------------------------------------ helpers */

function fmt(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

/* ------------------------------------------------------------------ screen */

export function FocusScreen() {
  const [mode, setMode] = useState<Mode>(MODES[0])
  const [phase, setPhase] = useState<"work" | "break">("work")
  const [remaining, setRemaining] = useState(MODES[0].work * 60)
  const [running, setRunning] = useState(false)
  const [task, setTask] = useState<string>(TASK_OPTIONS[0])
  const [distractions, setDistractions] = useState(0)
  const [startOpen, setStartOpen] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)

  // music
  const [musicOn, setMusicOn] = useState(false)
  const [track, setTrack] = useState(TRACKS[0])
  const [volume, setVolume] = useState(60)

  const totalForPhase = (phase === "work" ? mode.work : mode.break) * 60
  const progress = 1 - remaining / totalForPhase

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // countdown
  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  // phase transition when timer hits 0
  useEffect(() => {
    if (remaining !== 0) return
    setRunning(false)
    if (phase === "work") {
      toast.success("Work session complete. Time for a break.")
      setPhase("break")
      setRemaining(mode.break * 60)
      setRunning(true)
    } else {
      toast("Break over. Ready for the next session?")
      setPhase("work")
      setRemaining(mode.work * 60)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining])

  const selectMode = (m: Mode) => {
    setMode(m)
    setPhase("work")
    setRemaining(m.work * 60)
    setRunning(false)
    setDistractions(0)
  }

  const reset = () => {
    setRunning(false)
    setPhase("work")
    setRemaining(mode.work * 60)
    setDistractions(0)
  }

  const skip = () => {
    if (phase === "work") {
      setPhase("break")
      setRemaining(mode.break * 60)
    } else {
      setPhase("work")
      setRemaining(mode.work * 60)
    }
    setRunning(false)
  }

  const endSession = () => {
    setRunning(false)
    setPhase("work")
    setRemaining(mode.work * 60)
    setDistractions(0)
    toast.success("Session ended. Nice work.")
  }

  const startFromSheet = (selTask: string, selMode: Mode, autoMusic: boolean) => {
    setTask(selTask)
    setMode(selMode)
    setPhase("work")
    setRemaining(selMode.work * 60)
    setDistractions(0)
    setRunning(true)
    if (autoMusic) setMusicOn(true)
    setStartOpen(false)
    toast.success(`Focusing on "${selTask}"`)
  }

  const isBreak = phase === "break"

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/70 text-primary">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">Focus</h1>
        </div>
        <button
          type="button"
          onClick={() => setStatsOpen(true)}
          aria-label="Focus stats"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-secondary/40 text-muted-foreground transition-colors hover:text-foreground"
        >
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Session type chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => selectMode(m)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
              mode.id === m.id
                ? "border-primary/50 bg-primary/15 text-foreground"
                : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
            )}
          >
            {m.name} {m.work}/{m.break}
          </button>
        ))}
      </div>

      {/* Hero timer */}
      <TimerCard
        remaining={remaining}
        progress={progress}
        label={isBreak ? "Break" : mode.name}
        isBreak={isBreak}
        running={running}
        onReset={reset}
        onToggle={() => setRunning((r) => !r)}
        onSkip={skip}
      />

      {/* Active session details */}
      <AnimatePresence>
        {running && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "rounded-2xl border p-4",
                isBreak ? "border-emerald-500/30 bg-emerald-500/10" : "glass",
              )}
            >
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {isBreak ? "On a break" : "What are you working on?"}
              </p>
              {!isBreak && (
                <select
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  aria-label="Linked task"
                  className="mt-1 w-full rounded-lg bg-transparent text-base font-semibold outline-none [color-scheme:dark]"
                >
                  {TASK_OPTIONS.map((t) => (
                    <option key={t} value={t} className="bg-card">
                      {t}
                    </option>
                  ))}
                </select>
              )}
              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setDistractions((d) => d + 1)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-secondary/40 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary/70"
                >
                  <Target className="h-4 w-4 text-orange-400" aria-hidden="true" />
                  Distractions
                  <span className="rounded-md bg-orange-500/20 px-1.5 py-0.5 font-bold text-orange-400 tabular-nums">
                    {distractions}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={endSession}
                  className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/20"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  End session
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode selector cards */}
      <section>
        <h2 className="mb-3 text-sm font-semibold tracking-tight">Session Mode</h2>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
          {MODES.map((m) => {
            const Icon = m.icon
            const selected = mode.id === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMode(m)}
                className={cn(
                  "w-40 shrink-0 rounded-2xl border p-4 text-left transition-all",
                  selected
                    ? "border-primary/60 bg-primary/10 glow-primary"
                    : "glass hover:border-white/20",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl",
                    selected ? "bg-primary/20 text-primary" : "bg-secondary/70 text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold">{m.name}</p>
                <p className="text-xs text-muted-foreground">{m.desc}</p>
                <p className="mt-2 text-xs font-medium tabular-nums text-foreground/80">
                  {m.work} min work / {m.break} min break
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Focus music player */}
      <MusicPlayer
        on={musicOn}
        onToggle={() => setMusicOn((v) => !v)}
        track={track}
        onTrack={setTrack}
        volume={volume}
        onVolume={setVolume}
      />

      {/* Today's progress */}
      <TodayProgress />

      {/* History */}
      <SessionHistory />

      {/* Start session FAB */}
      <button
        type="button"
        onClick={() => setStartOpen(true)}
        className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-6 py-3.5 text-sm font-semibold text-white shadow-lg glow-primary"
      >
        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
        Start Session
      </button>

      <StartSheet
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onStart={startFromSheet}
        defaultTask={task}
        defaultMode={mode}
      />

      <StatsSheet open={statsOpen} onClose={() => setStatsOpen(false)} />
    </div>
  )
}

/* ------------------------------------------------------------------ timer card */

function TimerCard({
  remaining,
  progress,
  label,
  isBreak,
  running,
  onReset,
  onToggle,
  onSkip,
}: {
  remaining: number
  progress: number
  label: string
  isBreak: boolean
  running: boolean
  onReset: () => void
  onToggle: () => void
  onSkip: () => void
}) {
  const R = 130
  const CIRC = 2 * Math.PI * R
  const offset = CIRC * (1 - progress)

  return (
    <div className="glass relative flex flex-col items-center rounded-3xl p-6">
      <motion.div
        animate={running ? { scale: [1, 1.015, 1] } : { scale: 1 }}
        transition={running ? { duration: 2.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" } : {}}
        className="relative"
      >
        <svg width="296" height="296" viewBox="0 0 296 296" className="-rotate-90">
          <defs>
            <linearGradient id="focusRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isBreak ? "#10b981" : "#7C3AED"} />
              <stop offset="100%" stopColor={isBreak ? "#34d399" : "#06B6D4"} />
            </linearGradient>
          </defs>
          <circle cx="148" cy="148" r={R} fill="none" stroke="hsl(var(--secondary))" strokeWidth="12" opacity={0.4} />
          <motion.circle
            cx="148"
            cy="148"
            r={R}
            fill="none"
            stroke="url(#focusRing)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-5xl font-bold tabular-nums tracking-tight">
            {fmt(remaining)}
          </span>
          <span
            className={cn(
              "mt-1 flex items-center gap-1.5 text-sm font-medium",
              isBreak ? "text-emerald-400" : "text-muted-foreground",
            )}
          >
            {isBreak && <Coffee className="h-4 w-4" aria-hidden="true" />}
            {label}
          </span>
        </div>
      </motion.div>

      {/* controls */}
      <div className="mt-6 flex items-center gap-5">
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-secondary/40 text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-label={running ? "Pause" : "Play"}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg glow-primary"
        >
          {running ? (
            <Pause className="h-7 w-7 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-7 w-7 translate-x-0.5 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip"
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-secondary/40 text-muted-foreground transition-colors hover:text-foreground"
        >
          <SkipForward className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ music player */

function MusicPlayer({
  on,
  onToggle,
  track,
  onTrack,
  volume,
  onVolume,
}: {
  on: boolean
  onToggle: () => void
  track: string
  onTrack: (t: string) => void
  volume: number
  onVolume: (v: number) => void
}) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 className="text-sm font-semibold tracking-tight">Focus Music</h2>
        </div>
        {on && <EqualizerBars />}
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {TRACKS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTrack(t)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
              track === t
                ? "border-accent/50 bg-accent/15 text-foreground"
                : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label={on ? "Pause music" : "Play music"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white"
        >
          {on ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-0.5 fill-current" aria-hidden="true" />
          )}
        </button>
        <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolume(Number(e.target.value))}
          aria-label="Volume"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary"
        />
        <span className="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
          {volume}
        </span>
      </div>
    </div>
  )
}

function EqualizerBars() {
  const bars = [0, 1, 2, 3]
  return (
    <div className="flex items-end gap-0.5" aria-hidden="true">
      {bars.map((i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-primary to-accent"
          animate={{ height: [6, 16, 9, 18, 6] }}
          transition={{
            duration: 0.9,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ today progress */

function TodayProgress() {
  const focusedHours = 1.75
  const goalHours = 4
  const pct = Math.min(1, focusedHours / goalHours)
  const R = 46
  const CIRC = 2 * Math.PI * R

  return (
    <section className="glass rounded-2xl p-4">
      <h2 className="text-sm font-semibold tracking-tight">Today&apos;s Focus</h2>
      <div className="mt-3 flex items-center gap-5">
        <div className="relative shrink-0">
          <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
            <defs>
              <linearGradient id="todayRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
            <circle cx="56" cy="56" r={R} fill="none" stroke="hsl(var(--secondary))" strokeWidth="9" opacity={0.4} />
            <motion.circle
              cx="56"
              cy="56"
              r={R}
              fill="none"
              stroke="url(#todayRing)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              initial={{ strokeDashoffset: CIRC }}
              animate={{ strokeDashoffset: CIRC * (1 - pct) }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-xl font-bold tabular-nums">1h 45m</span>
            <span className="text-[10px] text-muted-foreground">of {goalHours}h goal</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <StatLine label="Sessions completed" value="3 sessions" />
          <StatLine label="Total focus time" value="1h 45m" />
          <StatLine label="Longest session" value="50 min" />
        </div>
      </div>
    </section>
  )
}

function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold tabular-nums">{value}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ history */

function SessionHistory() {
  const weekTotal = HISTORY.reduce((a, b) => a + b.duration, 0)
  const hrs = Math.floor(weekTotal / 60)
  const mins = weekTotal % 60

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight">Recent Sessions</h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {hrs}h {mins}m this week
        </span>
      </div>
      <div className="space-y-2">
        {HISTORY.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass flex items-center gap-3 rounded-xl p-3"
          >
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                s.complete ? "bg-emerald-500/15 text-emerald-400" : "bg-orange-500/15 text-orange-400",
              )}
            >
              {s.complete ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <CircleDashed className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{s.task}</p>
              <p className="text-xs text-muted-foreground">
                {s.when} &middot; {s.type}
              </p>
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground/80">
              {s.duration}m
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ start sheet */

function StartSheet({
  open,
  onClose,
  onStart,
  defaultTask,
  defaultMode,
}: {
  open: boolean
  onClose: () => void
  onStart: (task: string, mode: Mode, autoMusic: boolean) => void
  defaultTask: string
  defaultMode: Mode
}) {
  const [task, setTask] = useState(defaultTask)
  const [mode, setMode] = useState(defaultMode)
  const [autoMusic, setAutoMusic] = useState(true)

  return (
    <Sheet open={open} onClose={onClose} title="Start a focus session">
      <SheetLabel>Working on</SheetLabel>
      <div className="space-y-2">
        {TASK_OPTIONS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTask(t)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-all",
              task === t
                ? "border-primary/50 bg-primary/15 text-foreground"
                : "border-white/10 bg-secondary/40 text-muted-foreground hover:text-foreground",
            )}
          >
            <ListTodo className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t}</span>
            {task === t && <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <SheetLabel>Session type</SheetLabel>
      <div className="grid grid-cols-3 gap-2">
        {MODES.map((m) => {
          const Icon = m.icon
          const sel = mode.id === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition-all",
                sel ? "border-primary/60 bg-primary/10 glow-primary" : "border-white/10 bg-secondary/40",
              )}
            >
              <Icon className={cn("h-5 w-5", sel ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
              <span className="text-xs font-semibold">{m.name}</span>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {m.work}/{m.break}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-secondary/40 px-4 py-3">
        <div className="flex items-center gap-2">
          <Music className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="text-sm font-medium">Auto-start music</span>
        </div>
        <Toggle on={autoMusic} onChange={setAutoMusic} label="Auto-start music" />
      </div>

      <button
        type="button"
        onClick={() => onStart(task, mode, autoMusic)}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3.5 text-sm font-semibold text-white glow-primary"
      >
        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
        Start Focusing
      </button>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ stats sheet */

function StatsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Focus stats">
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Today" value="3" sub="sessions" />
        <StatTile label="Today" value="1h 45m" sub="focused" />
        <StatTile label="Best streak" value="6 days" sub="in a row" />
        <StatTile label="Avg session" value="41 min" sub="length" />
      </div>

      <SheetLabel>This week</SheetLabel>
      <div className="glass rounded-2xl p-4">
        <div className="flex items-end justify-between gap-2">
          {WEEK_FOCUS.map((d, i) => {
            const isToday = i === TODAY_INDEX
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-28 w-full items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.hours / WEEK_MAX) * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                    className={cn(
                      "w-full rounded-t-lg",
                      isToday ? "bg-gradient-to-t from-primary to-accent glow-primary" : "bg-secondary",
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

      <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-secondary/40 px-4 py-3">
        <span className="text-sm text-muted-foreground">Total focus hours (all time)</span>
        <span className="text-lg font-bold tabular-nums text-gradient">312h</span>
      </div>
    </Sheet>
  )
}

function StatTile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ shared UI */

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

function SheetLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </p>
  )
}
