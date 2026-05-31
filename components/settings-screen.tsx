"use client"

import { useState } from "react"
import type React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  X,
  Check,
  ChevronRight,
  Sparkles,
  Bell,
  Palette,
  Moon,
  Timer,
  Plug,
  ShieldCheck,
  Crown,
  LogOut,
  Sun,
  Laptop,
  Download,
  Trash2,
  Database,
  FileText,
  Scale,
  Calendar as CalendarIcon,
  Table2,
  HeartPulse,
  NotebookPen,
  Camera,
} from "lucide-react"
import { toast } from "sonner"

const ACCENTS = [
  { id: "purple", color: "#7c3aed" },
  { id: "cyan", color: "#06b6d4" },
  { id: "emerald", color: "#10b981" },
  { id: "amber", color: "#f59e0b" },
  { id: "rose", color: "#f43f5e" },
  { id: "blue", color: "#3b82f6" },
]

const AVATAR_COLORS = [
  "from-violet-500 to-fuchsia-500",
  "from-cyan-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-indigo-500 to-purple-500",
]

const AI_PROVIDERS = ["Auto (Recommended)", "OpenAI", "Claude", "Gemini", "DeepSeek"]
const SNOOZE_OPTIONS = ["5 min", "10 min", "15 min"]
const FOCUS_PRESETS = ["Pomodoro", "Deep Work", "Flow"]
const ALARM_SOUNDS = ["Aurora", "Sunrise", "Tide", "Chimes", "Pulse"]
const MUSIC_TRACKS = ["Lo-fi", "Rain", "White Noise", "Nature"]

type Integration = {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  connected: boolean
}

export function SettingsScreen() {
  const router = useRouter()

  // profile
  const [name, setName] = useState("Alex Johnson")
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0])
  const [isPro, setIsPro] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  // aria & ai
  const [provider, setProvider] = useState(AI_PROVIDERS[0])
  const [providerOpen, setProviderOpen] = useState(false)
  const [coaching, setCoaching] = useState(true)
  const [morning, setMorning] = useState(true)
  const [evening, setEvening] = useState(false)
  const [aiLang, setAiLang] = useState<"English" | "Arabic">("English")

  // notifications
  const [dailyReminders, setDailyReminders] = useState(true)
  const [habitReminders, setHabitReminders] = useState(true)
  const [sleepReminder, setSleepReminder] = useState(true)
  const [focusReminders, setFocusReminders] = useState(false)
  const [ariaInsights, setAriaInsights] = useState(true)

  // appearance
  const [theme, setTheme] = useState<"Dark" | "Light" | "System">("Dark")
  const [accent, setAccent] = useState("purple")
  const [appIcon, setAppIcon] = useState<"dark" | "light" | "gradient">("gradient")
  const [reduceMotion, setReduceMotion] = useState(false)

  // sleep
  const [alarmSound, setAlarmSound] = useState(ALARM_SOUNDS[0])
  const [alarmSoundOpen, setAlarmSoundOpen] = useState(false)
  const [snooze, setSnooze] = useState(SNOOZE_OPTIONS[1])
  const [sleepGoal, setSleepGoal] = useState(8)
  const [bedtimeReminder, setBedtimeReminder] = useState(true)

  // focus
  const [defaultSession, setDefaultSession] = useState(FOCUS_PRESETS[0])
  const [autoBreaks, setAutoBreaks] = useState(true)
  const [focusMusic, setFocusMusic] = useState(true)
  const [musicTrack, setMusicTrack] = useState(MUSIC_TRACKS[0])
  const [focusGoal, setFocusGoal] = useState(3)

  // integrations
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: "gcal", name: "Google Calendar", icon: CalendarIcon, connected: true },
    { id: "notion", name: "Notion", icon: NotebookPen, connected: false },
    { id: "sheets", name: "Google Sheets", icon: Table2, connected: false },
    { id: "health", name: "Apple Health", icon: HeartPulse, connected: false },
  ])

  const [logoutOpen, setLogoutOpen] = useState(false)

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((it) => (it.id === id ? { ...it, connected: !it.connected } : it)),
    )
    const it = integrations.find((i) => i.id === id)
    toast.success(it?.connected ? `Disconnected ${it.name}` : `Connected ${it?.name}`)
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ name, plan: isPro ? "Pro" : "Free" }, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "arctek-data.json"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Data exported")
  }

  return (
    <div className="min-h-dvh pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 glass-strong px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
        </div>
      </header>

      <div className="mx-auto w-full max-w-md space-y-6 px-4 pt-5">
        {/* Profile */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-4"
        >
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xl font-bold text-white",
                avatarColor,
              )}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-lg font-bold tracking-tight">{name}</h2>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    isPro
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {isPro ? "Pro" : "Free"}
                </span>
              </div>
              <p className="truncate text-sm text-muted-foreground">alex@example.com</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="mt-4 w-full rounded-xl border border-white/10 bg-secondary/50 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
          >
            Edit Profile
          </button>
        </motion.section>

        {/* Upgrade banner (free only) */}
        {!isPro && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-primary/30 p-5"
            style={{
              background:
                "linear-gradient(135deg, rgba(124,58,237,0.25), rgba(6,182,212,0.15))",
            }}
          >
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="font-bold tracking-tight">Upgrade to Pro</h3>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-foreground/90">
              {["Unlimited ARIA coaching", "Advanced analytics", "All integrations", "Priority support"].map(
                (f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {f}
                  </li>
                ),
              )}
            </ul>
            <button
              type="button"
              onClick={() => {
                setIsPro(true)
                toast.success("Welcome to Pro! Your trial has started.")
              }}
              className="glow-primary mt-4 w-full rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-white"
            >
              Start 7-day Free Trial
            </button>
          </motion.section>
        )}

        {/* ARIA & AI */}
        <Group title="ARIA & AI" icon={Sparkles}>
          <Row label="AI Provider" value={provider} onClick={() => setProviderOpen(true)} />
          <ToggleRow label="ARIA Coaching" on={coaching} onChange={setCoaching} />
          <ToggleRow
            label="Morning Briefing"
            sub="7:00 AM"
            on={morning}
            onChange={setMorning}
          />
          <ToggleRow
            label="Evening Reflection"
            sub="9:00 PM"
            on={evening}
            onChange={setEvening}
          />
          <SegmentRow
            label="AI Language"
            options={["English", "Arabic"]}
            value={aiLang}
            onChange={(v) => setAiLang(v as "English" | "Arabic")}
          />
        </Group>

        {/* Notifications */}
        <Group title="Notifications" icon={Bell}>
          <ToggleRow label="Daily Reminders" on={dailyReminders} onChange={setDailyReminders} />
          <ToggleRow label="Habit Reminders" on={habitReminders} onChange={setHabitReminders} />
          <ToggleRow
            label="Sleep Reminder"
            sub="10:30 PM"
            on={sleepReminder}
            onChange={setSleepReminder}
          />
          <ToggleRow label="Focus Reminders" on={focusReminders} onChange={setFocusReminders} />
          <ToggleRow label="ARIA Insights" on={ariaInsights} onChange={setAriaInsights} />
        </Group>

        {/* Appearance */}
        <Group title="Appearance" icon={Palette}>
          <SegmentRow
            label="Theme"
            options={["Dark", "Light", "System"]}
            value={theme}
            onChange={(v) => setTheme(v as "Dark" | "Light" | "System")}
            icons={{ Dark: Moon, Light: Sun, System: Laptop }}
          />
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium">Accent Color</span>
            <div className="flex items-center gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`${a.id} accent`}
                  onClick={() => setAccent(a.id)}
                  className={cn(
                    "h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                    accent === a.id ? "ring-white/80 scale-110" : "ring-transparent",
                  )}
                  style={{ backgroundColor: a.color }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium">App Icon</span>
            <div className="flex items-center gap-2">
              {(["dark", "light", "gradient"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-label={`${opt} icon`}
                  onClick={() => setAppIcon(opt)}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ring-2 transition-all",
                    appIcon === opt ? "ring-primary" : "ring-transparent",
                    opt === "dark" && "bg-secondary text-foreground",
                    opt === "light" && "bg-white text-black",
                    opt === "gradient" && "bg-gradient-to-br from-primary to-accent text-white",
                  )}
                >
                  A
                </button>
              ))}
            </div>
          </div>
          <ToggleRow label="Reduce Animations" on={reduceMotion} onChange={setReduceMotion} />
        </Group>

        {/* Sleep & Alarm */}
        <Group title="Sleep & Alarm" icon={Moon}>
          <Row label="Default Alarm Sound" value={alarmSound} onClick={() => setAlarmSoundOpen(true)} />
          <SegmentRow
            label="Snooze Duration"
            options={SNOOZE_OPTIONS}
            value={snooze}
            onChange={setSnooze}
          />
          <SliderRow
            label="Sleep Goal"
            min={6}
            max={9}
            step={0.5}
            value={sleepGoal}
            onChange={setSleepGoal}
            format={(v) => `${v}h`}
          />
          <ToggleRow
            label="Bedtime Reminder"
            sub="10:45 PM"
            on={bedtimeReminder}
            onChange={setBedtimeReminder}
          />
        </Group>

        {/* Focus */}
        <Group title="Focus" icon={Timer}>
          <SegmentRow
            label="Default Session"
            options={FOCUS_PRESETS}
            value={defaultSession}
            onChange={setDefaultSession}
          />
          <ToggleRow label="Auto-start Breaks" on={autoBreaks} onChange={setAutoBreaks} />
          <ToggleRow
            label="Focus Music"
            sub={musicTrack}
            on={focusMusic}
            onChange={setFocusMusic}
          />
          <SliderRow
            label="Daily Focus Goal"
            min={1}
            max={8}
            step={0.5}
            value={focusGoal}
            onChange={setFocusGoal}
            format={(v) => `${v}h`}
          />
        </Group>

        {/* Integrations */}
        <Group title="Integrations" icon={Plug}>
          {integrations.map((it) => {
            const Icon = it.icon
            return (
              <div key={it.id} className="flex items-center justify-between px-4 py-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/80 text-accent">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium">{it.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleIntegration(it.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                    it.connected
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "border border-white/10 bg-secondary/60 text-foreground hover:bg-secondary",
                  )}
                >
                  {it.connected ? "Connected" : "Connect"}
                </button>
              </div>
            )
          })}
        </Group>

        {/* Data & Privacy */}
        <Group title="Data & Privacy" icon={ShieldCheck}>
          <ActionRow label="Export My Data" icon={Download} onClick={exportData} />
          <ActionRow
            label="Clear Cache"
            icon={Database}
            onClick={() => toast.success("Cache cleared")}
          />
          <ActionRow label="Privacy Policy" icon={FileText} onClick={() => toast("Opening Privacy Policy")} />
          <ActionRow label="Terms of Service" icon={Scale} onClick={() => toast("Opening Terms")} />
          <ActionRow
            label="Delete Account"
            icon={Trash2}
            destructive
            onClick={() => toast.error("This action is permanent")}
          />
        </Group>

        {/* Subscription */}
        <Group title="Subscription" icon={Crown}>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium">Current Plan</span>
            <span className={cn("text-sm font-semibold", isPro ? "text-primary" : "text-muted-foreground")}>
              {isPro ? "Pro" : "Free"}
            </span>
          </div>
          {isPro && (
            <>
              <ActionRow
                label="Manage Subscription"
                icon={Crown}
                onClick={() => toast("Opening subscription")}
              />
              <ActionRow
                label="Restore Purchases"
                icon={Download}
                onClick={() => toast.success("Purchases restored")}
              />
            </>
          )}
        </Group>

        {/* Logout */}
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 py-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/20"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log Out
        </button>

        <p className="pt-1 text-center text-xs text-muted-foreground">Arctek AI · v1.0.0</p>
      </div>

      {/* Edit Profile Sheet */}
      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <SheetLabel>Avatar Color</SheetLabel>
        <div className="flex flex-wrap gap-3">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label="Avatar color"
              onClick={() => setAvatarColor(c)}
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white ring-2 ring-offset-2 ring-offset-background transition-all",
                c,
                avatarColor === c ? "ring-white/80" : "ring-transparent",
              )}
            >
              {avatarColor === c && <Camera className="h-4 w-4" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <SheetLabel>Name</SheetLabel>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary/50"
        />
        <SheetLabel>Email</SheetLabel>
        <input
          value="alex@example.com"
          readOnly
          className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-secondary/30 px-4 py-3 text-sm text-muted-foreground outline-none"
        />
        <button
          type="button"
          onClick={() => {
            setEditOpen(false)
            toast.success("Profile updated")
          }}
          className="glow-primary mt-6 w-full rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-white"
        >
          Save Changes
        </button>
      </Sheet>

      {/* AI Provider Sheet */}
      <Sheet open={providerOpen} onClose={() => setProviderOpen(false)} title="AI Provider">
        <div className="space-y-2">
          {AI_PROVIDERS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setProvider(p)
                setProviderOpen(false)
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                provider === p
                  ? "border-primary/50 bg-primary/10"
                  : "border-white/10 bg-secondary/40 hover:bg-secondary",
              )}
            >
              {p}
              {provider === p && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </Sheet>

      {/* Alarm Sound Sheet */}
      <Sheet open={alarmSoundOpen} onClose={() => setAlarmSoundOpen(false)} title="Alarm Sound">
        <div className="space-y-2">
          {ALARM_SOUNDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setAlarmSound(s)
                setAlarmSoundOpen(false)
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                alarmSound === s
                  ? "border-primary/50 bg-primary/10"
                  : "border-white/10 bg-secondary/40 hover:bg-secondary",
              )}
            >
              {s}
              {alarmSound === s && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </Sheet>

      {/* Logout confirmation */}
      <AnimatePresence>
        {logoutOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLogoutOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="glass-strong fixed left-1/2 top-1/2 z-50 w-[88%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6"
              role="alertdialog"
              aria-label="Confirm logout"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15">
                <LogOut className="h-6 w-6 text-destructive" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-center text-lg font-bold tracking-tight">Log out?</h3>
              <p className="mt-1 text-center text-sm text-muted-foreground">
                You&apos;ll need to sign in again to access your data.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setLogoutOpen(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-secondary/50 py-3 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLogoutOpen(false)
                    toast.success("Signed out")
                    router.push("/login")
                  }}
                  className="flex-1 rounded-xl bg-destructive py-3 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90"
                >
                  Log Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- primitives ---------- */

function Group({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
    >
      <div className="mb-2 flex items-center gap-2 px-1">
        <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
      </div>
      <div className="glass divide-y divide-white/5 overflow-hidden rounded-2xl">{children}</div>
    </motion.section>
  )
}

function Row({
  label,
  value,
  onClick,
}: {
  label: string
  value: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-white/5"
    >
      <span className="text-sm font-medium">{label}</span>
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {value}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </button>
  )
}

function ToggleRow({
  label,
  sub,
  on,
  onChange,
}: {
  label: string
  sub?: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="leading-tight">
        <p className="text-sm font-medium">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <Toggle on={on} onChange={onChange} label={label} />
    </div>
  )
}

function ActionRow({
  label,
  icon: Icon,
  onClick,
  destructive,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  onClick: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5"
    >
      <Icon
        className={cn("h-[18px] w-[18px]", destructive ? "text-destructive" : "text-muted-foreground")}
        aria-hidden="true"
      />
      <span className={cn("text-sm font-medium", destructive && "text-destructive")}>{label}</span>
    </button>
  )
}

function SegmentRow({
  label,
  options,
  value,
  onChange,
  icons,
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
  icons?: Record<string, React.ComponentType<{ className?: string }>>
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <span className="shrink-0 text-sm font-medium">{label}</span>
      <div className="flex rounded-lg bg-secondary/60 p-0.5">
        {options.map((opt) => {
          const OptIcon = icons?.[opt]
          const active = value === opt
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={cn(
                "relative flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                active ? "text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`seg-${label}`}
                  className="absolute inset-0 rounded-md bg-gradient-to-r from-primary to-accent"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                {OptIcon && <OptIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                {opt}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SliderRow({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  format: (v: number) => string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm font-semibold text-accent">{format(value)}</span>
      </div>
      <div className="relative flex items-center">
        <div className="absolute h-1.5 w-full rounded-full bg-secondary" />
        <div
          className="absolute h-1.5 rounded-full bg-gradient-to-r from-primary to-accent"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="relative h-1.5 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
        />
      </div>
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
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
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
    <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </p>
  )
}
