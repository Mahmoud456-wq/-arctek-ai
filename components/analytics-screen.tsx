"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  Moon,
  Zap,
  Repeat,
  Timer,
  Smile,
  Sparkles,
  Trophy,
  Flame,
  Award,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ data */

const PERIODS = ["Week", "Month", "3 Months"] as const
type Period = (typeof PERIODS)[number]

const PRODUCTIVITY = [
  { day: "Mon", score: 72 },
  { day: "Tue", score: 96 },
  { day: "Wed", score: 88 },
  { day: "Thu", score: 79 },
  { day: "Fri", score: 91 },
  { day: "Sat", score: 64 },
  { day: "Sun", score: 70 },
]

const SLEEP = [
  { day: "Mon", hours: 6.2 },
  { day: "Tue", hours: 5.8 },
  { day: "Wed", hours: 6.5 },
  { day: "Thu", hours: 7.1 },
  { day: "Fri", hours: 6.8 },
  { day: "Sat", hours: 8.2 },
  { day: "Sun", hours: 7.4 },
]

const HABITS = [
  { day: "Mon", water: 1, exercise: 1, reading: 1, meditate: 0 },
  { day: "Tue", water: 1, exercise: 1, reading: 1, meditate: 1 },
  { day: "Wed", water: 1, exercise: 0, reading: 0, meditate: 1 },
  { day: "Thu", water: 1, exercise: 1, reading: 1, meditate: 1 },
  { day: "Fri", water: 1, exercise: 1, reading: 1, meditate: 0 },
  { day: "Sat", water: 1, exercise: 0, reading: 1, meditate: 1 },
  { day: "Sun", water: 1, exercise: 1, reading: 0, meditate: 0 },
]

const FOCUS = [
  { day: "Mon", hours: 2.5 },
  { day: "Tue", hours: 3.8 },
  { day: "Wed", hours: 3.2 },
  { day: "Thu", hours: 1.8 },
  { day: "Fri", hours: 4.1 },
  { day: "Sat", hours: 1.2 },
  { day: "Sun", hours: 2.0 },
]

const MOOD = [
  { day: "Mon", score: 3 },
  { day: "Tue", score: 4 },
  { day: "Wed", score: 3 },
  { day: "Thu", score: 5 },
  { day: "Fri", score: 4 },
  { day: "Sat", score: 5 },
  { day: "Sun", score: 4 },
]

// hourly focus heatmap intensity 0-3 across 24h
const HOURLY = [
  0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 1, 2, 3, 2, 1, 1, 2, 1, 1, 0, 0,
]

const CORRELATIONS = [
  {
    icon: Zap,
    text: "On days you exercise, productivity is 34% higher.",
    confidence: 92,
    accent: "text-emerald-400",
  },
  {
    icon: Moon,
    text: "Your best sleep follows days with completed habits.",
    confidence: 87,
    accent: "text-accent",
  },
  {
    icon: Calendar,
    text: "Wednesday is your peak performance day.",
    confidence: 78,
    accent: "text-primary",
  },
]

const RECORDS = [
  { icon: Flame, label: "Longest focus streak", value: "12 days", accent: "text-orange-400" },
  { icon: Moon, label: "Best sleep score", value: "94/100", accent: "text-accent" },
  { icon: Trophy, label: "Most productive day", value: "Tue · 96", accent: "text-emerald-400" },
  { icon: Award, label: "Longest habit streak", value: "30 days", accent: "text-primary" },
]

const HABIT_LAYERS = [
  { key: "water", label: "Water", color: "hsl(189 94% 43%)" },
  { key: "exercise", label: "Exercise", color: "hsl(258 90% 66%)" },
  { key: "reading", label: "Reading", color: "hsl(142 71% 45%)" },
  { key: "meditate", label: "Meditate", color: "hsl(38 92% 50%)" },
]

const OVERALL_SCORE = 81

/* ------------------------------------------------------------------ screen */

export function AnalyticsScreen() {
  const router = useRouter()
  const [period, setPeriod] = useState<Period>("Week")

  return (
    <div className="space-y-6 pb-4">
      {/* header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Back to home"
            className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        </div>
        <button
          type="button"
          onClick={() => toast.success("Exporting report")}
          aria-label="Export analytics"
          className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-foreground"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* period selector */}
      <div className="flex gap-2 rounded-2xl glass p-1">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={cn(
              "relative flex-1 rounded-xl py-2 text-sm font-medium transition-colors",
              period === p ? "text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {period === p && (
              <motion.span
                layoutId="periodPill"
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent"
                transition={{ type: "spring", damping: 26, stiffness: 320 }}
              />
            )}
            <span className="relative">{p}</span>
          </button>
        ))}
      </div>

      <OverallScoreCard />

      <ProductivitySection />
      <SleepSection />
      <HabitsSection />
      <FocusSection />
      <MoodSection />

      <CorrelationInsights />
      <PersonalRecords />
    </div>
  )
}

/* ------------------------------------------------------------------ overall score */

function OverallScoreCard() {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (OVERALL_SCORE / 100) * circumference

  const breakdown = [
    { label: "Sleep", value: 68, icon: Moon },
    { label: "Productivity", value: 88, icon: Zap },
    { label: "Habits", value: 75, icon: Repeat },
    { label: "Focus", value: 82, icon: Timer },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-6"
    >
      <div className="flex items-center gap-5">
        <div className="relative h-32 w-32 flex-shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="overallRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(258 90% 66%)" />
                <stop offset="100%" stopColor="hsl(189 94% 43%)" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(240 6% 18%)" strokeWidth="10" />
            <motion.circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#overallRing)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold tracking-tight">{OVERALL_SCORE}</span>
            <span className="text-[10px] text-muted-foreground">/ 100</span>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight">Performing Well</p>
          <div className="mt-1.5 flex items-center gap-1 text-sm font-medium text-emerald-400">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            +7% vs last period
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {breakdown.map((b) => {
          const Icon = b.icon
          return (
            <div key={b.label} className="rounded-2xl border border-white/8 bg-secondary/30 p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {b.label}
                </span>
                <span className="text-sm font-bold">{b.value}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary/60">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${b.value}%` }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                />
              </div>
            </div>
          )
        })}
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ section shell */

function ChartSection({
  title,
  icon: Icon,
  trend,
  children,
  stats,
}: {
  title: string
  icon: typeof Moon
  trend?: { value: string; up: boolean }
  children: React.ReactNode
  stats: { label: string; value: string }[]
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      className="glass rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
          {title}
        </h2>
        {trend && (
          <span
            className={cn(
              "flex items-center gap-1 text-xs font-medium",
              trend.up ? "text-emerald-400" : "text-orange-400",
            )}
          >
            {trend.up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {trend.value}
          </span>
        )}
      </div>
      <div className="h-44 w-full">{children}</div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-sm font-bold tracking-tight">{s.value}</p>
            <p className="text-[10px] leading-tight text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ productivity */

function ProductivitySection() {
  return (
    <ChartSection
      title="Productivity"
      icon={Zap}
      trend={{ value: "+12%", up: true }}
      stats={[
        { label: "Avg", value: "80" },
        { label: "Best", value: "96" },
        { label: "Tasks", value: "47" },
        { label: "Completion", value: "84%" },
      ]}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={PRODUCTIVITY} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 18%)" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="score"
            stroke="hsl(258 90% 66%)"
            strokeWidth={3}
            dot={{ r: 3, fill: "hsl(258 90% 66%)" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartSection>
  )
}

/* ------------------------------------------------------------------ sleep */

function SleepSection() {
  return (
    <ChartSection
      title="Sleep"
      icon={Moon}
      trend={{ value: "-4%", up: false }}
      stats={[
        { label: "Avg Hrs", value: "6.9" },
        { label: "Best", value: "8.2" },
        { label: "Debt", value: "-4.2h" },
        { label: "Consistency", value: "71%" },
      ]}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={SLEEP} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 18%)" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 10]} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="hours"
            stroke="hsl(189 94% 43%)"
            strokeWidth={3}
            dot={{ r: 3, fill: "hsl(189 94% 43%)" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartSection>
  )
}

/* ------------------------------------------------------------------ habits */

function HabitsSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      className="glass rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Repeat className="h-4 w-4 text-accent" aria-hidden="true" />
          Habits
        </h2>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
          <TrendingUp className="h-3.5 w-3.5" />
          +8%
        </span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={HABITS} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 18%)" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            {HABIT_LAYERS.map((layer, i) => (
              <Bar
                key={layer.key}
                dataKey={layer.key}
                stackId="habits"
                fill={layer.color}
                radius={i === HABIT_LAYERS.length - 1 ? [4, 4, 0, 0] : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {HABIT_LAYERS.map((layer) => (
          <div key={layer.key} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded" style={{ backgroundColor: layer.color }} aria-hidden="true" />
            <span className="text-[11px] text-muted-foreground">{layer.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {[
          { label: "Total", value: "163" },
          { label: "Best Day", value: "Thu" },
          { label: "Active", value: "6" },
          { label: "Avg Rate", value: "79%" },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-sm font-bold tracking-tight">{s.value}</p>
            <p className="text-[10px] leading-tight text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ focus */

function FocusSection() {
  const max = Math.max(...HOURLY)
  const heatColor = (v: number) => {
    if (v === 0) return "bg-secondary/50"
    const ratio = v / max
    if (ratio > 0.75) return "bg-primary"
    if (ratio > 0.5) return "bg-primary/70"
    return "bg-primary/40"
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      className="glass rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Timer className="h-4 w-4 text-accent" aria-hidden="true" />
          Focus
        </h2>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
          <TrendingUp className="h-3.5 w-3.5" />
          +15%
        </span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={FOCUS} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 18%)" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <Bar dataKey="hours" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {[
          { label: "Total Hrs", value: "18.6" },
          { label: "Sessions", value: "21" },
          { label: "Avg Len", value: "53m" },
          { label: "Best Streak", value: "12d" },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-sm font-bold tracking-tight">{s.value}</p>
            <p className="text-[10px] leading-tight text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Top productive hours</p>
        <div className="grid grid-cols-12 gap-1">
          {HOURLY.map((v, h) => (
            <div
              key={h}
              className={cn("aspect-square rounded-[3px]", heatColor(v))}
              title={`${h}:00 — ${v === 0 ? "no focus" : `${v} intensity`}`}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9px] text-muted-foreground">
          <span>12a</span>
          <span>6a</span>
          <span>12p</span>
          <span>6p</span>
          <span>11p</span>
        </div>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ mood */

function MoodSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      className="glass rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Smile className="h-4 w-4 text-accent" aria-hidden="true" />
          Mood Trend
        </h2>
        <span className="text-xs font-medium text-muted-foreground">Best: Thu &amp; Sat</span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={MOOD} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(258 90% 66%)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="hsl(258 90% 66%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 18%)" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 5]} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="hsl(258 90% 66%)"
              strokeWidth={3}
              fill="url(#moodFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ correlations */

function CorrelationInsights() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      className="gradient-border rounded-3xl"
    >
      <div className="glass-strong rounded-3xl p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
            <Sparkles className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight">ARIA Correlation Insights</h2>
        </div>
        <ul className="space-y-3">
          {CORRELATIONS.map((c, i) => {
            const Icon = c.icon
            return (
              <li key={i} className="flex items-start gap-3 rounded-2xl border border-white/8 bg-secondary/30 p-3">
                <span className={cn("mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-secondary/60", c.accent)}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <p className="text-sm leading-relaxed">{c.text}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary/60">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${c.confidence}%` }} />
                    </div>
                    <span className="text-[10px] font-medium text-muted-foreground">{c.confidence}% confidence</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ records */

function PersonalRecords() {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-tight">
        <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
        Personal Records
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {RECORDS.map((r, i) => {
          const Icon = r.icon
          return (
            <motion.div
              key={r.label}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-4"
            >
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/60", r.accent)}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-lg font-bold tracking-tight">{r.value}</p>
              <p className="text-[11px] leading-tight text-muted-foreground">{r.label}</p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
