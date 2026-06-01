"use client"

import { useState, useRef, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  ArrowLeft,
  Settings,
  Send,
  Sparkles,
  Moon,
  Zap,
  Repeat,
  Smile,
  BarChart3,
  Lightbulb,
  TrendingUp,
  ChevronRight,
  Check,
  ArrowUpRight,
  X,
  Bookmark,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ data */

type ChatMessage = {
  id: string
  role: "aria" | "user"
  text: string
  time: string
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "aria",
    text: "Good morning! I've analyzed your data. You slept 6.5h but your optimal is 7.5h. Your top priority today should be 'Review project proposal'. Want me to build your schedule for today?",
    time: "8:02 AM",
  },
  {
    id: "m2",
    role: "user",
    text: "Yes, build my schedule",
    time: "8:03 AM",
  },
  {
    id: "m3",
    role: "aria",
    text: "Here's your optimized schedule:\n• 9:00–10:30 AM → Deep Work: Review proposal\n• 10:30–10:45 AM → Break\n• 11:00–12:00 PM → Team standup + emails\n• 2:00–3:30 PM → Focus: Read 20 pages\n• 9:45 PM → Bedtime (to hit 7.5h target)",
    time: "8:03 AM",
  },
]

const QUICK_ACTIONS = [
  {
    label: "Build my schedule",
    prompt:
      "Based on my tasks and sleep data, build an optimized schedule for today. Consider when I'm most productive and factor in breaks.",
  },
  {
    label: "Analyze my week",
    prompt:
      "Analyze my productivity, sleep, and habits this week and give me insights about patterns, improvements, and wins.",
  },
  {
    label: "Improve my habits",
    prompt:
      "Look at my habit completion rates and suggest which 2-3 habits I should focus on to see the most impact.",
  },
  {
    label: "Sleep tips",
    prompt:
      "Based on my sleep patterns, give me 3 specific, actionable tips to improve my sleep quality and consistency.",
  },
  {
    label: "Motivate me",
    prompt:
      "Give me a personalized motivational message based on my recent progress, challenges, and achievements.",
  },
]

const TODAY_SUMMARY = [
  { label: "Sleep", value: "6.5h", icon: Moon, tone: "warn" as const },
  { label: "Productivity", value: "85%", icon: Zap, tone: "good" as const },
  { label: "Habits", value: "4/6", icon: Repeat, tone: "alert" as const },
  { label: "Mood", value: "Good", icon: Smile, tone: "good" as const },
]

const TONE_STYLES: Record<"good" | "warn" | "alert", string> = {
  good: "text-emerald-400 bg-emerald-400/10",
  warn: "text-yellow-400 bg-yellow-400/10",
  alert: "text-orange-400 bg-orange-400/10",
}

type Insight = {
  id: string
  icon: typeof Moon
  title: string
  body: string
  action: string
  accent: string
}

const INSIGHTS: Insight[] = [
  {
    id: "i1",
    icon: Moon,
    title: "Sleep Insight",
    body: "You've slept under 7h for 4 days straight. Aim for a 9:45 PM bedtime tonight.",
    action: "Set bedtime reminder",
    accent: "text-accent",
  },
  {
    id: "i2",
    icon: Repeat,
    title: "Habit Alert",
    body: "Your reading streak is at risk. Complete it before 8 PM to protect 8 days.",
    action: "View habit",
    accent: "text-orange-400",
  },
  {
    id: "i3",
    icon: TrendingUp,
    title: "Productivity Peak",
    body: "Your best focus window is 9–11 AM. Schedule deep work there.",
    action: "Plan deep work",
    accent: "text-primary",
  },
  {
    id: "i4",
    icon: Sparkles,
    title: "Weekly Win",
    body: "You completed 23% more tasks than last week. Momentum is building.",
    action: "See report",
    accent: "text-emerald-400",
  },
]

const REPORT_CATEGORIES = [
  { label: "Sleep", score: 65, color: "bg-yellow-400" },
  { label: "Productivity", score: 88, color: "bg-emerald-400" },
  { label: "Habits", score: 75, color: "bg-primary" },
  { label: "Wellbeing", score: 82, color: "bg-accent" },
]

const REPORT_SCORE = 78

/* ------------------------------------------------------------------ responses */

function ariaReply(prompt: string): string {
  const p = prompt.toLowerCase()
  if (p.includes("schedule")) {
    return "Here's your optimized schedule:\n• 9:00–10:30 AM → Deep Work\n• 11:00–12:00 PM → Standup + emails\n• 2:00–3:30 PM → Focus block\n• 9:45 PM → Bedtime target"
  }
  if (p.includes("week")) {
    return "This week you're at 78/100. Productivity (88) is your strength, sleep (65) is dragging the average. Two more nights at 7.5h would push you past 85."
  }
  if (p.includes("habit")) {
    return "You're completing 4 of 6 habits daily. Reading is your weakest link, especially on Wednesdays. Try stacking it right after dinner."
  }
  if (p.includes("sleep")) {
    return "Three quick wins: dim screens after 9 PM, keep a consistent wake time, and avoid caffeine after 2 PM. Your sleep score should climb within a week."
  }
  if (p.includes("motivate")) {
    return "You've shown up 14 days in a row. That consistency is rarer than you think — keep stacking small wins and the results compound."
  }
  return "Got it. I'll factor that into your plan. Anything specific you'd like me to optimize — sleep, focus, or habits?"
}

function now() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

/* ------------------------------------------------------------------ screen */

export function AriaScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState("")
  const [thinking, setThinking] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const didMount = useRef(false)

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true
      return
    }
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages, thinking])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || thinking) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      time: now(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setThinking(true)

    try {
      console.log("[v0] ARIA: Sending message to API")

      // Prepare user context
      const userContext = {
        userName: user?.displayName || "User",
        todayStats: {
          sleepScore: 72,
          productivityScore: 85,
          habitsCompleted: 4,
          habitsTotal: 6,
          tasksCompleted: 2,
          tasksTotal: 5,
        },
        currentTime: new Date().toISOString(),
      }

      // Create aria message with streaming text
      const ariaMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "aria",
        text: "",
        time: now(),
      }
      setMessages((prev) => [...prev, ariaMsg])

      const response = await fetch("/api/aria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages.map((m) => ({
            role: m.role === "aria" ? "assistant" : "user",
            content: m.text,
          })),
          userContext,
        }),
      })

      if (!response.ok) {
        throw new Error("ARIA API failed")
      }

      if (!response.body) {
        throw new Error("No response body")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk

        // Update the aria message with streaming text
        setMessages((prev) => {
          const updated = [...prev]
          const lastMsg = updated[updated.length - 1]
          if (lastMsg && lastMsg.role === "aria") {
            lastMsg.text = fullText
          }
          return updated
        })
      }

      console.log("[v0] ARIA: Message complete")
    } catch (error) {
      console.error("[v0] ARIA error:", error)
      setMessages((prev) =>
        prev.map((m) =>
          m.id.startsWith("a-") && m.text === ""
            ? {
                ...m,
                text: "ARIA is unavailable right now. Try again.",
              }
            : m,
        ),
      )
    } finally {
      setThinking(false)
    }
  }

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
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              ARIA
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
            </h1>
            <p className="text-xs text-muted-foreground">Your Personal AI Coach</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toast("ARIA settings")}
          aria-label="ARIA settings"
          className="flex h-10 w-10 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-foreground"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <AvatarHero thinking={thinking} />

      <InsightsCarousel />

      <CoachingReport onOpenReport={() => setReportOpen(true)} />

      <ChatSection messages={messages} thinking={thinking} scrollRef={scrollRef} />

      <ChatInput
        input={input}
        onChange={setInput}
        onSend={() => send(input)}
        onQuick={send}
      />

      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  )
}

/* ------------------------------------------------------------------ avatar hero */

function AvatarHero({ thinking }: { thinking: boolean }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-border rounded-3xl"
    >
      <div className="glass-strong rounded-3xl p-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <AnimatePresence>
              {thinking && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: [0.6, 0.2, 0.6], scale: [1, 1.15, 1] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.6, repeat: Number.POSITIVE_INFINITY }}
                  className="absolute inset-0 rounded-full bg-primary/30 blur-xl"
                />
              )}
            </AnimatePresence>
            <span className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-90 glow-primary" />
            <Sparkles className="relative h-10 w-10 text-primary-foreground" aria-hidden="true" />
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-sm font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {thinking ? "Thinking..." : "Online · Ready to help"}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {TODAY_SUMMARY.map((s) => {
            const Icon = s.icon
            return (
              <div
                key={s.label}
                className="flex items-center gap-3 rounded-2xl border border-white/8 bg-secondary/30 p-3"
              >
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", TONE_STYLES[s.tone])}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-bold tracking-tight">{s.value}</p>
                  <p className="text-[11px] text-muted-foreground">{s.label}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ insights carousel */

function InsightsCarousel() {
  const [active, setActive] = useState(0)

  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold tracking-tight">Proactive Insights</h2>
      <div
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1"
        onScroll={(e) => {
          const el = e.currentTarget
          const idx = Math.round(el.scrollLeft / (el.clientWidth * 0.85))
          setActive(Math.min(idx, INSIGHTS.length - 1))
        }}
      >
        {INSIGHTS.map((insight) => {
          const Icon = insight.icon
          return (
            <div
              key={insight.id}
              className="glass w-[85%] flex-shrink-0 snap-center rounded-2xl p-4"
            >
              <div className="flex items-center gap-2">
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/60", insight.accent)}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-semibold tracking-tight">{insight.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{insight.body}</p>
              <button
                type="button"
                onClick={() => toast(insight.action)}
                className="mt-3 flex items-center gap-1 text-xs font-medium text-primary"
              >
                {insight.action}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {INSIGHTS.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === active ? "w-5 bg-primary" : "w-1.5 bg-white/20",
            )}
            aria-hidden="true"
          />
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ coaching report */

function CoachingReport({ onOpenReport }: { onOpenReport: () => void }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (REPORT_SCORE / 100) * circumference

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-3xl p-5"
    >
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 flex-shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
            <defs>
              <linearGradient id="reportRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(258 90% 66%)" />
                <stop offset="100%" stopColor="hsl(189 94% 43%)" />
              </linearGradient>
            </defs>
            <circle cx="40" cy="40" r={radius} fill="none" stroke="hsl(240 6% 18%)" strokeWidth="7" />
            <motion.circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="url(#reportRing)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              whileInView={{ strokeDashoffset: offset }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight">{REPORT_SCORE}</span>
            <span className="text-[10px] text-muted-foreground">/ 100</span>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight">This Week&apos;s Report</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Strong productivity, room to grow on sleep. You&apos;re trending up.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {REPORT_CATEGORIES.map((cat) => (
          <div key={cat.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{cat.label}</span>
              <span className="font-semibold">{cat.score}/100</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary/60">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${cat.score}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className={cn("h-full rounded-full", cat.color)}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenReport}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary/70 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
      >
        View full report
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ chat */

function ChatSection({
  messages,
  thinking,
  scrollRef,
}: {
  messages: ChatMessage[]
  thinking: boolean
  scrollRef: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-tight">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
        Chat with ARIA
      </h2>
      <div className="glass rounded-3xl p-4">
        <div className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </AnimatePresence>
          {thinking && <TypingIndicator />}
          <div ref={scrollRef} />
        </div>
      </div>
    </section>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 24, stiffness: 320 }}
      className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent">
          <Sparkles className="h-3.5 w-3.5 text-primary-foreground" aria-hidden="true" />
        </span>
      )}
      <div className={cn("max-w-[78%]", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
            isUser
              ? "rounded-br-md bg-gradient-to-br from-primary to-[hsl(258_80%_58%)] text-primary-foreground"
              : "rounded-bl-md border border-white/8 bg-secondary/50 text-foreground",
          )}
        >
          {message.text}
        </div>
        <p className={cn("mt-1 text-[10px] text-muted-foreground", isUser ? "text-right" : "text-left")}>
          {message.time}
        </p>
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-end gap-2"
    >
      <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent">
        <Sparkles className="h-3.5 w-3.5 text-primary-foreground" aria-hidden="true" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/8 bg-secondary/50 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: i * 0.18 }}
          />
        ))}
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ input */

function ChatInput({
  input,
  onChange,
  onSend,
  onQuick,
}: {
  input: string
  onChange: (v: string) => void
  onSend: () => void
  onQuick: (v: string) => void
}) {
  return (
    <section className="sticky bottom-[max(env(safe-area-inset-bottom),0.5rem)] z-20">
      <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
        {QUICK_ACTIONS.map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => onQuick(q.prompt)}
            className="flex-shrink-0 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            {q.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSend()
        }}
        className="glass-strong flex items-center gap-2 rounded-2xl p-2"
      >
        <input
          value={input}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ask ARIA anything..."
          aria-label="Message ARIA"
          className="flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Send message"
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground transition-opacity disabled:opacity-40 glow-primary"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  )
}

/* ------------------------------------------------------------------ report sheet */

const STRENGTHS = [
  "Completed 23% more tasks than last week",
  "Hit your focus target on 5 of 7 days",
  "Maintained a 14-day habit streak",
]

const IMPROVEMENTS = [
  "Sleep averaged 6.5h — below your 7.5h target",
  "Reading habit missed twice this week",
  "Evening screen time crept past 10:30 PM",
]

const NEXT_GOALS = [
  "Lights out by 9:45 PM on weeknights",
  "Protect a 9–11 AM deep work block daily",
  "Complete reading before 8 PM",
]

function ReportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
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
            className="glass-strong fixed inset-x-0 bottom-0 z-[70] mx-auto max-h-[88vh] max-w-md overflow-y-auto rounded-t-3xl pb-8"
          >
            <div className="sticky top-0 flex justify-center bg-transparent pt-3">
              <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
            </div>
            <div className="px-5 pt-3">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                  <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
                  Weekly Report
                </h2>
                <button type="button" onClick={onClose} aria-label="Close">
                  <X className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>
                  This was a strong week overall, landing at 78/100. Your productivity was the
                  standout — you completed nearly a quarter more tasks than last week and protected
                  your morning focus windows consistently.
                </p>
                <p>
                  Sleep remains the limiting factor. Averaging 6.5h kept your recovery score
                  capped, and the late nights correlated with your lower-energy afternoons.
                  Closing that gap is the single biggest lever for next week.
                </p>
                <p>
                  Emotionally you trended positive, with mood holding at &quot;Good&quot; on most days.
                  Keep leaning on the habits that are working, and let&apos;s tighten the evening
                  routine.
                </p>
              </div>

              <ReportList title="Strengths this week" items={STRENGTHS} variant="good" />
              <ReportList title="Areas to improve" items={IMPROVEMENTS} variant="warn" />
              <ReportList title="Next week's focus" items={NEXT_GOALS} variant="goal" />

              <button
                type="button"
                onClick={() => {
                  toast.success("Report saved")
                  onClose()
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-accent py-3.5 text-sm font-semibold text-primary-foreground glow-primary"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Save report
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function ReportList({
  title,
  items,
  variant,
}: {
  title: string
  items: string[]
  variant: "good" | "warn" | "goal"
}) {
  const config = {
    good: { icon: Check, color: "text-emerald-400 bg-emerald-400/10" },
    warn: { icon: ArrowUpRight, color: "text-orange-400 bg-orange-400/10" },
    goal: { icon: Lightbulb, color: "text-primary bg-primary/10" },
  }[variant]
  const Icon = config.icon

  return (
    <div className="mt-5">
      <h3 className="mb-2 text-sm font-semibold tracking-tight">{title}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span className={cn("mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md", config.color)}>
              <Icon className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="text-sm leading-relaxed text-muted-foreground">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
