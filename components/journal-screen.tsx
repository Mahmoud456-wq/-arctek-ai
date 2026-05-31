"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Heart,
  CalendarDays,
  Flame,
  Laugh,
  Smile,
  Meh,
  Frown,
  CloudRain,
  ImagePlus,
  Sparkles,
  ChevronRight,
  X,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ moods */

type MoodKey = "great" | "good" | "okay" | "low" | "hard"

type Mood = {
  key: MoodKey
  label: string
  icon: typeof Smile
  color: string
  bg: string
  ring: string
}

const MOODS: Mood[] = [
  { key: "great", label: "Great", icon: Laugh, color: "text-emerald-300", bg: "bg-emerald-400/15", ring: "ring-emerald-400/50" },
  { key: "good", label: "Good", icon: Smile, color: "text-teal-300", bg: "bg-teal-400/15", ring: "ring-teal-400/50" },
  { key: "okay", label: "Okay", icon: Meh, color: "text-amber-300", bg: "bg-amber-400/15", ring: "ring-amber-400/50" },
  { key: "low", label: "Low", icon: Frown, color: "text-orange-300", bg: "bg-orange-400/15", ring: "ring-orange-400/50" },
  { key: "hard", label: "Hard", icon: CloudRain, color: "text-rose-300", bg: "bg-rose-400/15", ring: "ring-rose-400/50" },
]

const MOOD_MAP = Object.fromEntries(MOODS.map((m) => [m.key, m])) as Record<MoodKey, Mood>

const MOOD_CAL_COLOR: Record<MoodKey | "none", string> = {
  great: "bg-emerald-400/80",
  good: "bg-teal-400/70",
  okay: "bg-amber-400/70",
  low: "bg-orange-400/70",
  hard: "bg-rose-400/70",
  none: "bg-secondary/60",
}

/* ------------------------------------------------------------------ data */

type Entry = {
  id: string
  dayOffset: number // days before "today"
  dateLabel: string
  day: string
  month: string
  mood: MoodKey
  text: string
  aiAnalyzed: boolean
}

const INITIAL_ENTRIES: Entry[] = [
  {
    id: "e1",
    dayOffset: 1,
    dateLabel: "Mon, Jun 2",
    day: "Monday",
    month: "June",
    mood: "good",
    text: "Shipped the focus screen and finally cleared my task backlog. Felt a steady sense of momentum all afternoon.",
    aiAnalyzed: true,
  },
  {
    id: "e2",
    dayOffset: 2,
    dateLabel: "Sun, Jun 1",
    day: "Sunday",
    month: "June",
    mood: "great",
    text: "Long walk by the water, slow coffee, no screens until noon. The kind of reset I keep forgetting I need.",
    aiAnalyzed: true,
  },
  {
    id: "e3",
    dayOffset: 3,
    dateLabel: "Sat, May 31",
    day: "Saturday",
    month: "May",
    mood: "okay",
    text: "A bit scattered today. Started three things and finished none, but at least I noticed the pattern early.",
    aiAnalyzed: false,
  },
  {
    id: "e4",
    dayOffset: 5,
    dateLabel: "Thu, May 29",
    day: "Thursday",
    month: "May",
    mood: "low",
    text: "Rough standup, felt behind on the roadmap. Took a break and it helped more than I expected.",
    aiAnalyzed: true,
  },
  {
    id: "e5",
    dayOffset: 8,
    dateLabel: "Mon, May 26",
    day: "Monday",
    month: "May",
    mood: "good",
    text: "Good deep work block in the morning. Protecting the first two hours of the day really does change everything.",
    aiAnalyzed: false,
  },
]

const PROMPTS = [
  "What made today meaningful?",
  "What challenged you today?",
  "What are you grateful for?",
]

// deterministic weekly mood trend (Mon..Sun)
const WEEK_TREND: MoodKey[] = ["good", "great", "okay", "low", "good", "great", "good"]

// deterministic 30-day calendar moods
const CALENDAR: (MoodKey | "none")[] = [
  "good", "great", "okay", "good", "low", "great", "good",
  "okay", "good", "great", "good", "low", "okay", "good",
  "great", "good", "good", "okay", "great", "good", "low",
  "good", "great", "good", "okay", "good", "great", "good",
  "none", "none",
]

/* ------------------------------------------------------------------ main */

export function JournalScreen() {
  const router = useRouter()
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES)
  const [todayMood, setTodayMood] = useState<MoodKey | null>(null)
  const [todayText, setTodayText] = useState("")
  const [editorOpen, setEditorOpen] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const hasToday = todayMood !== null && todayText.trim().length > 0

  const grouped = useMemo(() => {
    const map = new Map<string, Entry[]>()
    for (const e of entries) {
      const arr = map.get(e.month) ?? []
      arr.push(e)
      map.set(e.month, arr)
    }
    return Array.from(map.entries())
  }, [entries])

  function openEditorWithMood(mood: MoodKey) {
    setTodayMood(mood)
    setEditorOpen(true)
  }

  function saveEntry(mood: MoodKey, text: string) {
    setTodayMood(mood)
    setTodayText(text)
    setEditorOpen(false)
    toast.success("Entry saved")
  }

  return (
    <div className="relative min-h-dvh pb-16">
      {/* warm ambient gradient */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, rgba(124,58,237,0.18), transparent 60%), radial-gradient(90% 60% at 80% 10%, rgba(244,114,182,0.12), transparent 55%)",
        }}
        aria-hidden="true"
      />

      {/* header */}
      <header className="sticky top-0 z-20 glass-strong px-4 pb-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/")}
              aria-label="Back"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">Journal</h1>
              <Heart className="h-5 w-5 fill-rose-400/80 text-rose-400" aria-hidden="true" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />7 days
            </span>
            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              aria-label="Monthly mood calendar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground"
            >
              <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="relative px-4">
        {/* mood check-in OR today's entry */}
        {!hasToday ? (
          <MoodCheckIn onSelect={openEditorWithMood} />
        ) : (
          <TodayEntry
            mood={MOOD_MAP[todayMood!]}
            text={todayText}
            onContinue={() => setEditorOpen(true)}
          />
        )}

        {/* ARIA insights */}
        <section className="mt-5 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/5 p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent">
              <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold">ARIA insights</p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            {WEEK_TREND.map((m, i) => {
              const mood = MOOD_MAP[m]
              const Icon = mood.icon
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", mood.bg)}>
                    <Icon className={cn("h-5 w-5", mood.color)} aria-hidden="true" />
                  </span>
                  <span className="text-[10px] text-muted-foreground">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
                </div>
              )
            })}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-foreground/90">
            Your mood lifts most on days you journal before noon. Midweek tends to dip — a short evening entry on
            Thursdays could help steady it.
          </p>
          <button
            type="button"
            onClick={() => setStatsOpen(true)}
            className="mt-4 flex items-center gap-1 text-sm font-medium text-accent"
          >
            View full analysis
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>

        {/* past entries */}
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold tracking-tight">Past entries</h2>
          <div className="flex flex-col gap-5">
            {grouped.map(([month, monthEntries]) => (
              <div key={month}>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{month}</p>
                <div className="flex flex-col gap-3">
                  {monthEntries.map((e) => (
                    <EntryRow key={e.id} entry={e} onOpen={() => toast(`Opening ${e.dateLabel}`)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* editor */}
      <AnimatePresence>
        {editorOpen && (
          <JournalEditor
            initialMood={todayMood}
            initialText={todayText}
            onClose={() => setEditorOpen(false)}
            onSave={saveEntry}
          />
        )}
      </AnimatePresence>

      {/* stats sheet */}
      <BottomSheet open={statsOpen} onClose={() => setStatsOpen(false)} title="Mood analytics">
        <MoodAnalytics />
      </BottomSheet>

      {/* calendar sheet */}
      <BottomSheet open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Monthly mood">
        <MoodCalendar />
      </BottomSheet>
    </div>
  )
}

/* ------------------------------------------------------------------ check-in */

function MoodCheckIn({ onSelect }: { onSelect: (m: MoodKey) => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass mt-5 rounded-3xl border border-white/8 p-5 text-center"
    >
      <h2 className="text-lg font-bold tracking-tight text-balance">How are you feeling today?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Tap a mood to start today&apos;s entry</p>
      <div className="mt-5 flex items-end justify-between">
        {MOODS.map((m, i) => {
          const Icon = m.icon
          return (
            <motion.button
              key={m.key}
              type="button"
              onClick={() => onSelect(m.key)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -4 }}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <span className={cn("flex h-12 w-12 items-center justify-center rounded-full", m.bg)}>
                <Icon className={cn("h-6 w-6", m.color)} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">{m.label}</span>
            </motion.button>
          )
        })}
      </div>
    </motion.section>
  )
}

function TodayEntry({ mood, text, onContinue }: { mood: Mood; text: string; onContinue: () => void }) {
  const Icon = mood.icon
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass mt-5 rounded-3xl border border-white/8 p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-full", mood.bg)}>
            <Icon className={cn("h-6 w-6", mood.color)} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Today · feeling</p>
            <p className="text-base font-bold">{mood.label}</p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-accent/15 px-2 py-1 text-[10px] font-medium text-accent">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          ARIA analyzed
        </span>
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/90">{text}</p>
      <button
        type="button"
        onClick={onContinue}
        className="mt-4 w-full rounded-xl border border-white/8 bg-secondary/50 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary/80"
      >
        Continue writing
      </button>
    </motion.section>
  )
}

function EntryRow({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const mood = MOOD_MAP[entry.mood]
  const Icon = mood.icon
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onOpen}
      className="glass flex items-start gap-3 rounded-2xl border border-white/8 p-4 text-left"
    >
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", mood.bg)}>
        <Icon className={cn("h-5 w-5", mood.color)} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">{entry.dateLabel}</p>
          <span className="text-[10px] text-muted-foreground">{wordCount(entry.text)} words</span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{entry.text}</p>
      </div>
    </motion.button>
  )
}

/* ------------------------------------------------------------------ editor */

function JournalEditor({
  initialMood,
  initialText,
  onClose,
  onSave,
}: {
  initialMood: MoodKey | null
  initialText: string
  onClose: () => void
  onSave: (mood: MoodKey, text: string) => void
}) {
  const [mood, setMood] = useState<MoodKey>(initialMood ?? "okay")
  const [text, setText] = useState(initialText)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useEffect(() => {
    const id = setInterval(() => {
      if (text.trim()) {
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))
      }
    }, 30000)
    return () => clearInterval(id)
  }, [text])

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: "spring", damping: 32, stiffness: 320 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      <header className="glass-strong flex items-center gap-3 px-4 pb-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground"
        >
          <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <div>
          <p className="text-xs text-muted-foreground">Today</p>
          <p className="text-base font-bold tracking-tight">Tuesday, Jun 3</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4">
        {/* mood selector */}
        <div className="flex items-center justify-between">
          {MOODS.map((m) => {
            const Icon = m.icon
            const active = mood === m.key
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMood(m.key)}
                aria-label={m.label}
                aria-pressed={active}
                className="flex flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full transition-all",
                    m.bg,
                    active ? cn("ring-2", m.ring) : "opacity-50",
                  )}
                >
                  <Icon className={cn("h-5 w-5", m.color)} aria-hidden="true" />
                </span>
                <span className={cn("text-[10px]", active ? "font-semibold text-foreground" : "text-muted-foreground")}>
                  {m.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* prompts */}
        <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setText((t) => (t ? `${t}\n\n${p} ` : `${p} `))}
              className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent"
            >
              {p}
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your thoughts..."
          aria-label="Journal entry"
          autoFocus
          className="mt-4 min-h-[40vh] w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/50"
        />
      </div>

      <div className="glass-strong border-t border-white/8 px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
          <button type="button" className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Add photo
          </button>
          <span>
            {wordCount(text)} words {savedAt ? `· saved ${savedAt}` : ""}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSave(mood, text)}
          disabled={!text.trim()}
          className="w-full rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-white glow-primary disabled:opacity-40"
        >
          Save Entry
        </button>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ analytics */

function MoodAnalytics() {
  const counts = CALENDAR.filter((m) => m !== "none") as MoodKey[]
  const tally = MOODS.map((m) => ({
    mood: m,
    count: counts.filter((c) => c === m.key).length,
  }))
  const max = Math.max(...tally.map((t) => t.count), 1)
  const mostCommon = tally.reduce((a, b) => (b.count > a.count ? b : a))

  return (
    <div className="pb-2">
      {/* 30-day chart */}
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Last 30 days</p>
      <div className="flex items-end justify-between gap-2 rounded-2xl border border-white/8 bg-secondary/30 p-4">
        {tally.map(({ mood, count }) => {
          const Icon = mood.icon
          return (
            <div key={mood.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-24 w-full items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(count / max) * 100}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={cn("w-full rounded-t-md", MOOD_CAL_COLOR[mood.key])}
                />
              </div>
              <Icon className={cn("h-4 w-4", mood.color)} aria-hidden="true" />
              <span className="text-[10px] tabular-nums text-muted-foreground">{count}</span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatTile label="Most common" value={mostCommon.mood.label} sub={`${mostCommon.count} days`} />
        <StatTile label="Best week" value="Week 2" sub="avg Good+" />
        <StatTile label="Hardest week" value="Week 4" sub="2 low days" />
        <StatTile label="Entries logged" value={`${counts.length}`} sub="this month" />
      </div>

      <div className="mt-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/5 p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-xs font-semibold text-accent">ARIA observation</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">
          You logged {counts.length} entries this month and trended positive on {mostCommon.count} of them. Your steadiest
          stretch lined up with consistent sleep — protecting bedtime seems to lift your mood the next day.
        </p>
      </div>
    </div>
  )
}

function MoodCalendar() {
  return (
    <div className="pb-2">
      <div className="grid grid-cols-7 gap-1.5">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="text-center text-[10px] font-medium text-muted-foreground">
            {d}
          </span>
        ))}
        {CALENDAR.map((m, i) => (
          <motion.button
            key={i}
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.012 }}
            onClick={() => m !== "none" && toast(`${MOOD_MAP[m as MoodKey].label} day`)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-lg text-[11px] font-medium text-white/90",
              MOOD_CAL_COLOR[m],
            )}
          >
            {i + 1}
          </motion.button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        {MOODS.map((m) => (
          <div key={m.key} className="flex items-center gap-1.5">
            <span className={cn("h-3 w-3 rounded", MOOD_CAL_COLOR[m.key])} aria-hidden="true" />
            <span className="text-[11px] text-muted-foreground">{m.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className={cn("h-3 w-3 rounded", MOOD_CAL_COLOR.none)} aria-hidden="true" />
          <span className="text-[11px] text-muted-foreground">No data</span>
        </div>
      </div>
    </div>
  )
}

function StatTile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-secondary/30 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-bold tracking-tight">{value}</p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ helpers */

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function BottomSheet({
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
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="glass-strong fixed inset-x-0 bottom-0 z-[70] mx-auto max-h-[85vh] max-w-md overflow-y-auto rounded-t-3xl pb-8"
          >
            <div className="sticky top-0 flex justify-center pt-3">
              <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
            </div>
            <div className="px-5 pt-3">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                  <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
                  {title}
                </h2>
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
