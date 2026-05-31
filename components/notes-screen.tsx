"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Search,
  Plus,
  LayoutGrid,
  List,
  Pin,
  Sparkles,
  X,
  Bold,
  Italic,
  List as ListIcon,
  ListChecks,
  Heading,
  FileText,
  Copy,
  Trash2,
  Share2,
  ListTodo,
  GraduationCap,
  KeyRound,
  Layers,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ types & data */

type Category = "Work" | "Personal" | "Study" | "Ideas" | "Meeting"

type Note = {
  id: string
  title: string
  preview: string
  body: string
  category: Category
  createdAt: number
  pinned: boolean
  aiProcessed: boolean
}

const CATEGORY_STYLES: Record<Category, { dot: string; chip: string; text: string }> = {
  Work: { dot: "bg-primary", chip: "bg-primary/15 border-primary/30", text: "text-primary" },
  Personal: { dot: "bg-accent", chip: "bg-accent/15 border-accent/30", text: "text-accent" },
  Study: { dot: "bg-emerald-400", chip: "bg-emerald-400/15 border-emerald-400/30", text: "text-emerald-300" },
  Ideas: { dot: "bg-amber-400", chip: "bg-amber-400/15 border-amber-400/30", text: "text-amber-300" },
  Meeting: { dot: "bg-sky-400", chip: "bg-sky-400/15 border-sky-400/30", text: "text-sky-300" },
}

const HOUR = 1000 * 60 * 60
const DAY = HOUR * 24
const NOW = 1717200000000 // fixed reference to avoid hydration drift

const INITIAL_NOTES: Note[] = [
  {
    id: "n1",
    title: "Q4 Strategy Meeting",
    preview:
      "Aligning on three core bets for next quarter: retention, the ARIA assistant rollout, and pricing experiments.",
    body: "# Q4 Strategy Meeting\n\nThree core bets for next quarter:\n\n- Retention: ship streak recovery + smart reminders\n- ARIA assistant general availability\n- Pricing experiments on annual plans\n\nOwners assigned, revisit in two weeks.",
    category: "Work",
    createdAt: NOW - HOUR * 3,
    pinned: true,
    aiProcessed: true,
  },
  {
    id: "n2",
    title: "Book Notes: Atomic Habits",
    preview:
      "Identity-based habits beat outcome-based goals. Make it obvious, attractive, easy, and satisfying.",
    body: "# Atomic Habits\n\nKey ideas:\n\n- Identity over outcomes — become the type of person\n- The four laws: obvious, attractive, easy, satisfying\n- Environment design beats willpower\n- 1% better every day compounds",
    category: "Study",
    createdAt: NOW - DAY,
    pinned: true,
    aiProcessed: false,
  },
  {
    id: "n3",
    title: "App Feature Ideas",
    preview:
      "Voice journaling, ARIA weekly digest email, shared focus rooms, and a wind-down sleep ritual flow.",
    body: "# Feature Ideas\n\n- Voice journaling with transcription\n- ARIA weekly digest email\n- Shared focus rooms\n- Wind-down sleep ritual flow\n- Habit templates marketplace",
    category: "Ideas",
    createdAt: NOW - DAY * 2,
    pinned: false,
    aiProcessed: true,
  },
  {
    id: "n4",
    title: "Weekly Goals",
    preview: "Finish the focus screen, journal 5 days, run 3 times, and read 100 pages.",
    body: "# Weekly Goals\n\n- [ ] Finish focus screen\n- [ ] Journal 5 days\n- [ ] Run 3 times\n- [ ] Read 100 pages",
    category: "Personal",
    createdAt: NOW - DAY * 7,
    pinned: false,
    aiProcessed: false,
  },
  {
    id: "n5",
    title: "Standup Notes",
    preview: "Blockers on the sleep sync, ARIA latency improved, design review moved to Thursday.",
    body: "# Standup\n\n- Blocker: sleep sync API\n- ARIA latency down 40%\n- Design review -> Thursday",
    category: "Meeting",
    createdAt: NOW - DAY * 3,
    pinned: false,
    aiProcessed: true,
  },
  {
    id: "n6",
    title: "Trip Planning",
    preview: "Flights, the coastal hike, and a list of cafes to try while working remotely.",
    body: "# Trip\n\n- Book flights\n- Coastal hike day 2\n- Cafe list for remote work",
    category: "Personal",
    createdAt: NOW - DAY * 10,
    pinned: false,
    aiProcessed: false,
  },
]

const FILTERS = ["All", "Work", "Personal", "Study", "Ideas", "Meeting"] as const
type Filter = (typeof FILTERS)[number]

const AI_ACTIONS = [
  { id: "summarize", label: "Summarize this note", icon: FileText },
  { id: "actions", label: "Extract action items", icon: ListTodo },
  { id: "study", label: "Create study plan", icon: GraduationCap },
  { id: "concepts", label: "Find key concepts", icon: KeyRound },
  { id: "flashcards", label: "Generate flashcards", icon: Layers },
] as const

function relativeTime(ts: number) {
  const diff = NOW - ts
  if (diff < HOUR) return `${Math.max(1, Math.round(diff / (1000 * 60)))} min ago`
  if (diff < DAY) return `${Math.round(diff / HOUR)} hours ago`
  if (diff < DAY * 2) return "Yesterday"
  if (diff < DAY * 7) return `${Math.round(diff / DAY)} days ago`
  return `${Math.round(diff / (DAY * 7))} week${diff >= DAY * 14 ? "s" : ""} ago`
}

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/* ------------------------------------------------------------------ main */

export function NotesScreen() {
  const router = useRouter()
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("All")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [editing, setEditing] = useState<Note | null>(null)
  const [menuFor, setMenuFor] = useState<Note | null>(null)

  const pinned = useMemo(() => notes.filter((n) => n.pinned), [notes])

  const filtered = useMemo(() => {
    return notes
      .filter((n) => (filter === "All" ? true : n.category === filter))
      .filter((n) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return n.title.toLowerCase().includes(q) || n.preview.toLowerCase().includes(q)
      })
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [notes, filter, query])

  function createNote() {
    const note: Note = {
      id: `n${Date.now()}`,
      title: "",
      preview: "",
      body: "",
      category: "Personal",
      createdAt: NOW,
      pinned: false,
      aiProcessed: false,
    }
    setEditing(note)
  }

  function saveNote(updated: Note) {
    const preview = updated.body.replace(/[#*\-[\]]/g, "").trim().slice(0, 120)
    const finalNote = { ...updated, preview: preview || "No content yet" }
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === finalNote.id)
      return exists ? prev.map((n) => (n.id === finalNote.id ? finalNote : n)) : [finalNote, ...prev]
    })
  }

  function togglePin(id: string) {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id))
    toast.success("Note deleted")
  }

  function duplicateNote(note: Note) {
    setNotes((prev) => [{ ...note, id: `n${Date.now()}`, title: `${note.title} (copy)`, pinned: false }, ...prev])
    toast.success("Note duplicated")
  }

  return (
    <div className="min-h-dvh pb-16">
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
              <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
              <span className="rounded-full bg-secondary/80 px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
                {notes.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView((v) => (v === "grid" ? "list" : "grid"))}
              aria-label={view === "grid" ? "Switch to list view" : "Switch to grid view"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground"
            >
              {view === "grid" ? (
                <List className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <LayoutGrid className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={createNote}
              aria-label="New note"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white glow-primary"
            >
              <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* search */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className="glass h-11 w-full rounded-xl border border-white/8 bg-secondary/40 pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/40"
          />
        </div>
      </header>

      <div className="px-4">
        {/* category chips */}
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === f
                  ? "border-transparent bg-gradient-to-r from-primary to-accent text-white"
                  : "border-white/8 bg-secondary/50 text-muted-foreground hover:text-foreground",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {/* pinned */}
        {pinned.length > 0 && filter === "All" && !query && (
          <section className="mt-5">
            <div className="mb-2 flex items-center gap-1.5">
              <Pin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pinned</h2>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
              {pinned.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setEditing(n)}
                  className="glass w-44 shrink-0 rounded-2xl border border-white/8 p-3 text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("h-2 w-2 rounded-full", CATEGORY_STYLES[n.category].dot)} aria-hidden="true" />
                    <Pin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-semibold">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{n.preview}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* notes */}
        {filtered.length === 0 ? (
          <EmptyNotes onCreate={createNote} />
        ) : view === "grid" ? (
          <div className="mt-5 flex gap-3">
            <div className="flex flex-1 flex-col gap-3">
              {filtered.filter((_, i) => i % 2 === 0).map((n) => (
                <NoteCard key={n.id} note={n} onOpen={() => setEditing(n)} onMenu={() => setMenuFor(n)} />
              ))}
            </div>
            <div className="flex flex-1 flex-col gap-3">
              {filtered.filter((_, i) => i % 2 === 1).map((n) => (
                <NoteCard key={n.id} note={n} onOpen={() => setEditing(n)} onMenu={() => setMenuFor(n)} />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-3">
            {filtered.map((n) => (
              <NoteRow key={n.id} note={n} onOpen={() => setEditing(n)} onMenu={() => setMenuFor(n)} />
            ))}
          </div>
        )}
      </div>

      {/* editor */}
      <AnimatePresence>
        {editing && (
          <NoteEditor
            note={editing}
            onClose={() => setEditing(null)}
            onSave={saveNote}
          />
        )}
      </AnimatePresence>

      {/* options menu */}
      <OptionsSheet
        note={menuFor}
        onClose={() => setMenuFor(null)}
        onPin={(id) => {
          togglePin(id)
          setMenuFor(null)
        }}
        onDelete={(id) => {
          deleteNote(id)
          setMenuFor(null)
        }}
        onDuplicate={(n) => {
          duplicateNote(n)
          setMenuFor(null)
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ cards */

function CardMeta({ note }: { note: Note }) {
  const styles = CATEGORY_STYLES[note.category]
  return (
    <div className="mt-3 flex items-center gap-2">
      <span className={cn("rounded-md border px-1.5 py-0.5 text-[10px] font-medium", styles.chip, styles.text)}>
        {note.category}
      </span>
      <span className="text-[10px] text-muted-foreground">{relativeTime(note.createdAt)}</span>
    </div>
  )
}

function NoteCard({ note, onOpen, onMenu }: { note: Note; onOpen: () => void; onMenu: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass relative rounded-2xl border border-white/8 p-4"
    >
      <button
        type="button"
        onContextMenu={(e) => {
          e.preventDefault()
          onMenu()
        }}
        onClick={onOpen}
        className="block w-full text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 pr-1 text-sm font-semibold leading-snug">{note.title || "Untitled"}</h3>
          {note.pinned && <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />}
        </div>
        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">{note.preview}</p>
        <CardMeta note={note} />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">{wordCount(note.body)} words</span>
          {note.aiProcessed && <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
        </div>
      </button>
      <button
        type="button"
        onClick={onMenu}
        aria-label="Note options"
        className="absolute bottom-3 right-3 text-muted-foreground/40 hover:text-foreground"
      >
        <span className="sr-only">Options</span>
      </button>
    </motion.div>
  )
}

function NoteRow({ note, onOpen, onMenu }: { note: Note; onOpen: () => void; onMenu: () => void }) {
  const styles = CATEGORY_STYLES[note.category]
  return (
    <motion.button
      layout
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onOpen}
      onContextMenu={(e) => {
        e.preventDefault()
        onMenu()
      }}
      className="glass flex items-start gap-3 rounded-2xl border border-white/8 p-4 text-left"
    >
      <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", styles.dot)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold">{note.title || "Untitled"}</h3>
          {note.pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />}
        </div>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{note.preview}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className={cn("rounded-md border px-1.5 py-0.5 text-[10px] font-medium", styles.chip, styles.text)}>
            {note.category}
          </span>
          <span className="text-[10px] text-muted-foreground">{relativeTime(note.createdAt)}</span>
          <span className="text-[10px] text-muted-foreground">· {wordCount(note.body)} words</span>
          {note.aiProcessed && <Sparkles className="ml-auto h-3.5 w-3.5 text-accent" aria-hidden="true" />}
        </div>
      </div>
    </motion.button>
  )
}

function EmptyNotes({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/8 bg-secondary/50">
        <FileText className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold">No notes here</h3>
      <p className="mt-1 max-w-[240px] text-sm text-muted-foreground">
        Capture an idea, a meeting, or anything on your mind.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-4 flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-sm font-semibold text-white glow-primary"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        New note
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ editor */

const CATEGORIES: Category[] = ["Work", "Personal", "Study", "Ideas", "Meeting"]

function NoteEditor({
  note,
  onClose,
  onSave,
}: {
  note: Note
  onClose: () => void
  onSave: (n: Note) => void
}) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [category, setCategory] = useState<Category>(note.category)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [aiResult, setAiResult] = useState<{ label: string; text: string } | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const current = useMemo<Note>(
    () => ({ ...note, title, body, category }),
    [note, title, body, category],
  )

  const persist = () => {
    onSave(current)
    setSavedAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    )
  }

  // auto-save every 30s
  useEffect(() => {
    const id = setInterval(() => {
      onSave(current)
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))
    }, 30000)
    return () => clearInterval(id)
  }, [current, onSave])

  function wrapSelection(prefix: string, suffix = prefix) {
    const el = bodyRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = body.slice(start, end) || "text"
    const next = body.slice(0, start) + prefix + selected + suffix + body.slice(end)
    setBody(next)
  }

  function prefixLine(prefix: string) {
    const el = bodyRef.current
    if (!el) return
    const start = el.selectionStart
    const lineStart = body.lastIndexOf("\n", start - 1) + 1
    setBody(body.slice(0, lineStart) + prefix + body.slice(lineStart))
  }

  function runAi(action: (typeof AI_ACTIONS)[number]) {
    setAiOpen(false)
    const responses: Record<string, string> = {
      summarize: "This note centers on three priorities with clear owners and a two-week review checkpoint.",
      actions: "1. Assign owners to each bet\n2. Draft pricing experiment plan\n3. Schedule the 2-week review",
      study: "Day 1-2: Core concepts. Day 3-4: Apply with examples. Day 5: Self-quiz. Day 6-7: Review weak spots.",
      concepts: "Key concepts: identity-based habits, environment design, compounding, the four laws of behavior change.",
      flashcards: "Q: What beats willpower? A: Environment design.\nQ: The first law of behavior change? A: Make it obvious.",
    }
    setAiResult({ label: action.label, text: responses[action.id] ?? "Here's what ARIA found." })
    onSave({ ...current, aiProcessed: true })
    toast.success("ARIA finished")
  }

  const toolbar = [
    { icon: Bold, label: "Bold", action: () => wrapSelection("**") },
    { icon: Italic, label: "Italic", action: () => wrapSelection("*") },
    { icon: Heading, label: "Heading", action: () => prefixLine("# ") },
    { icon: ListIcon, label: "List", action: () => prefixLine("- ") },
    { icon: ListChecks, label: "Checklist", action: () => prefixLine("- [ ] ") },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: "spring", damping: 32, stiffness: 320 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      {/* editor header */}
      <header className="glass-strong flex items-center gap-3 px-4 pb-3 pt-4">
        <button
          type="button"
          onClick={() => {
            persist()
            onClose()
          }}
          aria-label="Back"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-secondary/60 text-muted-foreground"
        >
          <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          aria-label="Note title"
          className="min-w-0 flex-1 bg-transparent text-lg font-bold outline-none placeholder:text-muted-foreground/60"
        />
      </header>

      {/* category selector */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              category === c
                ? "border-transparent bg-gradient-to-r from-primary to-accent text-white"
                : "border-white/8 bg-secondary/50 text-muted-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* body */}
      <div className="flex-1 overflow-y-auto px-4">
        <textarea
          ref={bodyRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Start writing... markdown supported"
          aria-label="Note body"
          className="min-h-full w-full resize-none bg-transparent pb-32 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/50"
        />

        {aiResult && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-32 rounded-2xl border border-accent/30 bg-accent/5 p-4"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              <p className="text-xs font-semibold text-accent">{aiResult.label}</p>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{aiResult.text}</p>
          </motion.div>
        )}
      </div>

      {/* bottom toolbar */}
      <div className="glass-strong border-t border-white/8">
        <div className="flex items-center gap-1 px-3 py-2">
          {toolbar.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={t.action}
              aria-label={t.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
            >
              <t.icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            aria-label="ARIA note actions"
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white"
          >
            <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
        <div className="flex items-center justify-between px-4 pb-3 text-[11px] text-muted-foreground">
          <span>{wordCount(body)} words</span>
          <span>{savedAt ? `Saved ${savedAt}` : "Not saved yet"}</span>
        </div>
      </div>

      {/* AI actions sheet */}
      <BottomSheet open={aiOpen} onClose={() => setAiOpen(false)} title="ARIA note actions">
        <div className="flex flex-col gap-2 pb-2">
          {AI_ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => runAi(a)}
              className="flex items-center gap-3 rounded-xl border border-white/8 bg-secondary/40 px-4 py-3 text-left transition-colors hover:border-primary/30"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 text-accent">
                <a.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">{a.label}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ options sheet */

function OptionsSheet({
  note,
  onClose,
  onPin,
  onDelete,
  onDuplicate,
}: {
  note: Note | null
  onClose: () => void
  onPin: (id: string) => void
  onDelete: (id: string) => void
  onDuplicate: (n: Note) => void
}) {
  return (
    <BottomSheet open={!!note} onClose={onClose} title={note?.title || "Note options"}>
      {note && (
        <div className="flex flex-col gap-2 pb-2">
          <OptionRow icon={Pin} label={note.pinned ? "Unpin note" : "Pin note"} onClick={() => onPin(note.id)} />
          <OptionRow icon={Copy} label="Duplicate" onClick={() => onDuplicate(note)} />
          <OptionRow
            icon={Share2}
            label="Share"
            onClick={() => {
              toast.success("Share link copied")
              onClose()
            }}
          />
          <OptionRow icon={Trash2} label="Delete" destructive onClick={() => onDelete(note.id)} />
        </div>
      )}
    </BottomSheet>
  )
}

function OptionRow({
  icon: Icon,
  label,
  onClick,
  destructive,
}: {
  icon: typeof Pin
  label: string
  onClick: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-white/8 bg-secondary/40 px-4 py-3 text-left text-sm font-medium transition-colors",
        destructive ? "text-destructive hover:bg-destructive/10" : "hover:border-primary/30",
      )}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      {label}
    </button>
  )
}

/* ------------------------------------------------------------------ shared sheet */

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
            className="glass-strong fixed inset-x-0 bottom-0 z-[70] mx-auto max-h-[80vh] max-w-md overflow-y-auto rounded-t-3xl pb-8"
          >
            <div className="sticky top-0 flex justify-center pt-3">
              <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
            </div>
            <div className="px-5 pt-3">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="line-clamp-1 text-lg font-bold tracking-tight">{title}</h2>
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
