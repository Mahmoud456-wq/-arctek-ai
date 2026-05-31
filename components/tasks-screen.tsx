"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion, type PanInfo } from "framer-motion"
import {
  Search,
  SlidersHorizontal,
  Plus,
  Clock,
  Calendar,
  ChevronRight,
  Check,
  Trash2,
  X,
  Sparkles,
  ListTree,
  ClipboardList,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ types */

type Priority = "Critical" | "High" | "Medium" | "Low"
type DueBucket = "today" | "upcoming" | "overdue"

type Subtask = { id: string; title: string; done: boolean }

type Task = {
  id: string
  title: string
  description: string
  priority: Priority
  time: number
  deadlineLabel: string
  due: DueBucket
  subtasks: Subtask[]
  completed: boolean
}

/* --------------------------------------------------------------- constants */

const PRIORITIES: Priority[] = ["Critical", "High", "Medium", "Low"]
const TIME_OPTIONS = [15, 30, 45, 60, 90]

const PRIORITY_META: Record<
  Priority,
  { dot: string; pill: string; order: number }
> = {
  Critical: { dot: "bg-red-500", pill: "bg-red-500/15 text-red-400", order: 0 },
  High: { dot: "bg-orange-400", pill: "bg-orange-400/15 text-orange-300", order: 1 },
  Medium: { dot: "bg-yellow-400", pill: "bg-yellow-400/15 text-yellow-300", order: 2 },
  Low: { dot: "bg-sky-400", pill: "bg-sky-400/15 text-sky-300", order: 3 },
}

const FILTERS = ["All", "Today", "Upcoming", "Completed"] as const
type Filter = (typeof FILTERS)[number]

const INITIAL_TASKS: Task[] = [
  {
    id: "1",
    title: "Review project proposal",
    description: "Go through the Q3 proposal and leave feedback for the team.",
    priority: "Critical",
    time: 30,
    deadlineLabel: "Today",
    due: "today",
    subtasks: [
      { id: "1a", title: "Read executive summary", done: true },
      { id: "1b", title: "Check budget section", done: false },
      { id: "1c", title: "Add comments", done: false },
    ],
    completed: false,
  },
  {
    id: "2",
    title: "Team standup",
    description: "Daily sync with the product squad.",
    priority: "High",
    time: 15,
    deadlineLabel: "Today",
    due: "today",
    subtasks: [],
    completed: false,
  },
  {
    id: "3",
    title: "Read 20 pages",
    description: "Continue reading Deep Work, chapter 4.",
    priority: "Medium",
    time: 25,
    deadlineLabel: "Tomorrow",
    due: "upcoming",
    subtasks: [],
    completed: false,
  },
  {
    id: "4",
    title: "Buy groceries",
    description: "Weekly grocery run — produce, oats, coffee.",
    priority: "Low",
    time: 20,
    deadlineLabel: "This week",
    due: "upcoming",
    subtasks: [],
    completed: false,
  },
  {
    id: "5",
    title: "Update portfolio",
    description: "Add the two latest case studies and refresh the hero.",
    priority: "High",
    time: 60,
    deadlineLabel: "Overdue",
    due: "overdue",
    subtasks: [
      { id: "5a", title: "Write case study copy", done: false },
      { id: "5b", title: "Export screenshots", done: false },
    ],
    completed: false,
  },
]

/* AI subtask suggestions (mocked locally, keyed by loose title match) */
const AI_SUGGESTIONS: Record<string, string[]> = {
  default: ["Define the goal", "Break down the steps", "Set a time block", "Review and finalize"],
}

let idSeed = 100
const nextId = () => String(++idSeed)

/* -------------------------------------------------------------- main screen */

export function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [filter, setFilter] = useState<Filter>("All")
  const [query, setQuery] = useState("")
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)

  const detailTask = tasks.find((t) => t.id === detailId) ?? null

  const counts = useMemo(() => {
    const active = tasks.filter((t) => !t.completed)
    return {
      All: active.length,
      Today: active.filter((t) => t.due === "today" || t.due === "overdue").length,
      Upcoming: active.filter((t) => t.due === "upcoming").length,
      Completed: tasks.filter((t) => t.completed).length,
    } as Record<Filter, number>
  }, [tasks])

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false
      if (filter === "Completed") return t.completed
      if (t.completed) return false
      if (filter === "Today") return t.due === "today" || t.due === "overdue"
      if (filter === "Upcoming") return t.due === "upcoming"
      return true
    })
  }, [tasks, filter, query])

  const groups = useMemo(() => {
    return PRIORITIES.map((priority) => ({
      priority,
      items: visibleTasks.filter((t) => t.priority === priority),
    })).filter((g) => g.items.length > 0)
  }, [visibleTasks])

  /* mutations */
  const toggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const completed = !t.completed
        if (completed) toast.success("Task completed")
        return { ...t, completed }
      }),
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    if (detailId === id) setDetailId(null)
    toast("Task deleted")
  }

  const addTask = (data: {
    title: string
    priority: Priority
    time: number
    deadlineLabel: string
  }) => {
    const due: DueBucket =
      data.deadlineLabel === "Today"
        ? "today"
        : data.deadlineLabel === "Overdue"
          ? "overdue"
          : "upcoming"
    setTasks((prev) => [
      {
        id: nextId(),
        title: data.title,
        description: "",
        priority: data.priority,
        time: data.time,
        deadlineLabel: data.deadlineLabel,
        due,
        subtasks: [],
        completed: false,
      },
      ...prev,
    ])
    setQuickAddOpen(false)
    toast.success("Task added")
  }

  const updateTask = (id: string, patch: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))

  const isEmpty = tasks.length === 0
  const noResults = !isEmpty && visibleTasks.length === 0

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
            {counts.All}
          </span>
        </div>
        <button
          type="button"
          onClick={() => toast("Filters coming soon")}
          aria-label="Filter tasks"
          className="glass flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground"
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>

      {/* Search */}
      <div className="glass flex items-center gap-2 rounded-2xl px-3.5">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tasks..."
          className="w-full bg-transparent py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
            <X className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quick add */}
      <QuickAdd open={quickAddOpen} setOpen={setQuickAddOpen} onAdd={addTask} />

      {/* Filter tabs */}
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4">
        {FILTERS.map((f) => {
          const active = filter === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "relative shrink-0 px-3 py-2 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-1.5">
                {f}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    active ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground",
                  )}
                >
                  {counts[f]}
                </span>
              </span>
              {active && (
                <motion.span
                  layoutId="task-filter-underline"
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-primary to-accent"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* List */}
      {isEmpty ? (
        <TasksEmpty onAdd={() => setQuickAddOpen(true)} />
      ) : noResults ? (
        <p className="py-12 text-center text-sm text-muted-foreground">No matching tasks.</p>
      ) : (
        <div className="space-y-5 pt-1">
          {groups.map((group) => (
            <div key={group.priority}>
              <div className="mb-2 flex items-center gap-2 px-1">
                <span
                  className={cn("h-2 w-2 rounded-full", PRIORITY_META[group.priority].dot)}
                  aria-hidden="true"
                />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.priority}
                </h2>
                <span className="text-xs text-muted-foreground">{group.items.length}</span>
              </div>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {group.items.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggle={() => toggleComplete(task.id)}
                      onDelete={() => deleteTask(task.id)}
                      onOpen={() => setDetailId(task.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 mx-auto flex max-w-md justify-end px-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setQuickAddOpen(true)}
          aria-label="Add task"
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground glow-primary"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Detail sheet */}
      <TaskDetailSheet
        task={detailTask}
        onClose={() => setDetailId(null)}
        onUpdate={updateTask}
        onDelete={deleteTask}
        onToggle={toggleComplete}
      />
    </div>
  )
}

/* ----------------------------------------------------------------- quick add */

function QuickAdd({
  open,
  setOpen,
  onAdd,
}: {
  open: boolean
  setOpen: (v: boolean) => void
  onAdd: (d: { title: string; priority: Priority; time: number; deadlineLabel: string }) => void
}) {
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("Medium")
  const [time, setTime] = useState(30)
  const [deadline, setDeadline] = useState("Today")

  const submit = () => {
    if (!title.trim()) {
      toast.error("Add a task title")
      return
    }
    onAdd({ title: title.trim(), priority, time, deadlineLabel: deadline })
    setTitle("")
    setPriority("Medium")
    setTime(30)
    setDeadline("Today")
  }

  return (
    <div className="glass rounded-2xl">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left text-sm text-muted-foreground"
        >
          <Plus className="h-4 w-4 text-primary" aria-hidden="true" />
          Add a task...
        </button>
      ) : (
        <div className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">New task</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              <X className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </button>
          </div>

          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Task title"
            className="mt-3 w-full rounded-xl border border-white/10 bg-secondary/50 px-3 py-2.5 text-sm focus:border-primary/50 focus:outline-none"
          />

          <Label>Priority</Label>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((p) => (
              <Chip key={p} active={priority === p} onClick={() => setPriority(p)}>
                <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_META[p].dot)} aria-hidden="true" />
                {p}
              </Chip>
            ))}
          </div>

          <Label>Estimated time</Label>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((t) => (
              <Chip key={t} active={time === t} onClick={() => setTime(t)}>
                {t} min
              </Chip>
            ))}
          </div>

          <Label>Deadline</Label>
          <div className="flex flex-wrap gap-2">
            {["Today", "Tomorrow", "This week"].map((d) => (
              <Chip key={d} active={deadline === d} onClick={() => setDeadline(d)}>
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {d}
              </Chip>
            ))}
          </div>

          <button
            type="button"
            onClick={submit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-primary-foreground glow-primary transition-transform active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Task
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ task card */

const SWIPE_THRESHOLD = 80

function TaskCard({
  task,
  onToggle,
  onDelete,
  onOpen,
}: {
  task: Task
  onToggle: () => void
  onDelete: () => void
  onOpen: () => void
}) {
  const [hint, setHint] = useState<"none" | "complete" | "delete">("none")

  const handleDrag = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 40) setHint("complete")
    else if (info.offset.x < -40) setHint("delete")
    else setHint("none")
  }

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD) onToggle()
    else if (info.offset.x < -SWIPE_THRESHOLD) onDelete()
    setHint("none")
  }

  const doneSub = task.subtasks.filter((s) => s.done).length

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      className="relative overflow-hidden rounded-2xl"
    >
      {/* swipe backgrounds */}
      <div className="absolute inset-0 flex items-center justify-between rounded-2xl px-5">
        <span
          className={cn(
            "flex items-center gap-1.5 text-sm font-semibold text-emerald-400 transition-opacity",
            hint === "complete" ? "opacity-100" : "opacity-0",
          )}
        >
          <Check className="h-4 w-4" aria-hidden="true" /> Complete
        </span>
        <span
          className={cn(
            "ml-auto flex items-center gap-1.5 text-sm font-semibold text-red-400 transition-opacity",
            hint === "delete" ? "opacity-100" : "opacity-0",
          )}
        >
          Delete <Trash2 className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div
        className={cn(
          "absolute inset-0 rounded-2xl transition-colors",
          hint === "complete" && "bg-emerald-500/15",
          hint === "delete" && "bg-red-500/15",
        )}
      />

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        className="glass relative cursor-grab rounded-2xl p-3.5 active:cursor-grabbing"
      >
        <div className="flex items-start gap-3">
          {/* checkbox */}
          <button
            type="button"
            onClick={onToggle}
            aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
              task.completed ? "border-primary bg-primary" : "border-white/25",
            )}
          >
            <AnimatePresence>
              {task.completed && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                >
                  <Check className="h-3.5 w-3.5 text-primary-foreground" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* body — tap to open */}
          <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
            <span className="relative inline-block max-w-full">
              <span
                className={cn(
                  "block truncate text-sm font-medium transition-colors",
                  task.completed && "text-muted-foreground",
                )}
              >
                {task.title}
              </span>
              <motion.span
                className="absolute left-0 top-1/2 h-px bg-muted-foreground"
                initial={false}
                animate={{ width: task.completed ? "100%" : "0%" }}
                transition={{ duration: 0.25 }}
                aria-hidden="true"
              />
            </span>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-medium",
                  PRIORITY_META[task.priority].pill,
                )}
              >
                {task.priority}
              </span>
              <Meta icon={Clock}>{task.time} min</Meta>
              <Meta icon={Calendar} danger={task.due === "overdue"}>
                {task.deadlineLabel}
              </Meta>
              {task.subtasks.length > 0 && (
                <Meta icon={ListTree}>
                  {doneSub}/{task.subtasks.length}
                </Meta>
              )}
            </div>
          </button>

          <ChevronRight
            className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/60"
            aria-hidden="true"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

function Meta({
  icon: Icon,
  children,
  danger,
}: {
  icon: typeof Clock
  children: React.ReactNode
  danger?: boolean
}) {
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-[11px]",
        danger ? "text-red-400" : "text-muted-foreground",
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  )
}

/* ----------------------------------------------------------- detail sheet */

function TaskDetailSheet({
  task,
  onClose,
  onUpdate,
  onDelete,
  onToggle,
}: {
  task: Task | null
  onClose: () => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
}) {
  const [newSub, setNewSub] = useState("")

  const addSubtask = () => {
    if (!task || !newSub.trim()) return
    onUpdate(task.id, {
      subtasks: [...task.subtasks, { id: nextId(), title: newSub.trim(), done: false }],
    })
    setNewSub("")
  }

  const toggleSub = (sid: string) => {
    if (!task) return
    onUpdate(task.id, {
      subtasks: task.subtasks.map((s) => (s.id === sid ? { ...s, done: !s.done } : s)),
    })
  }

  const aiBreakdown = () => {
    if (!task) return
    const existing = new Set(task.subtasks.map((s) => s.title))
    const suggestions = AI_SUGGESTIONS.default.filter((s) => !existing.has(s))
    onUpdate(task.id, {
      subtasks: [
        ...task.subtasks,
        ...suggestions.map((title) => ({ id: nextId(), title, done: false })),
      ],
    })
    toast.success("ARIA added suggested subtasks")
  }

  return (
    <AnimatePresence>
      {task && (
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
            <div className="sticky top-0 z-10 flex flex-col items-center bg-transparent pt-3">
              <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
            </div>

            <div className="px-5 pt-2">
              {/* title row */}
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label="Toggle complete"
                  className={cn(
                    "mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
                    task.completed ? "border-primary bg-primary" : "border-white/25",
                  )}
                >
                  {task.completed && (
                    <Check className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
                  )}
                </button>
                <input
                  value={task.title}
                  onChange={(e) => onUpdate(task.id, { title: e.target.value })}
                  className="w-full bg-transparent text-lg font-bold tracking-tight focus:outline-none"
                />
                <button type="button" onClick={onClose} aria-label="Close" className="mt-1">
                  <X className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </button>
              </div>

              {/* description */}
              <textarea
                value={task.description}
                onChange={(e) => onUpdate(task.id, { description: e.target.value })}
                placeholder="Add a description..."
                rows={2}
                className="mt-3 w-full resize-none rounded-xl border border-white/10 bg-secondary/40 p-3 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
              />

              {/* editors */}
              <div className="mt-4 space-y-3">
                <EditorRow label="Priority">
                  <div className="flex flex-wrap gap-1.5">
                    {PRIORITIES.map((p) => (
                      <Chip
                        key={p}
                        active={task.priority === p}
                        onClick={() => onUpdate(task.id, { priority: p })}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_META[p].dot)} aria-hidden="true" />
                        {p}
                      </Chip>
                    ))}
                  </div>
                </EditorRow>

                <EditorRow label="Time">
                  <div className="flex flex-wrap gap-1.5">
                    {TIME_OPTIONS.map((t) => (
                      <Chip key={t} active={task.time === t} onClick={() => onUpdate(task.id, { time: t })}>
                        {t} min
                      </Chip>
                    ))}
                  </div>
                </EditorRow>

                <EditorRow label="Deadline">
                  <div className="flex flex-wrap gap-1.5">
                    {["Today", "Tomorrow", "This week"].map((d) => (
                      <Chip
                        key={d}
                        active={task.deadlineLabel === d}
                        onClick={() =>
                          onUpdate(task.id, {
                            deadlineLabel: d,
                            due: d === "Today" ? "today" : "upcoming",
                          })
                        }
                      >
                        {d}
                      </Chip>
                    ))}
                  </div>
                </EditorRow>
              </div>

              {/* subtasks */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Subtasks</h3>
                  <button
                    type="button"
                    onClick={aiBreakdown}
                    className="flex items-center gap-1.5 rounded-lg bg-primary/15 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Break into subtasks
                  </button>
                </div>

                <div className="space-y-1.5">
                  {task.subtasks.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSub(s.id)}
                      className="flex w-full items-center gap-2.5 rounded-xl bg-secondary/40 px-3 py-2.5 text-left"
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          s.done ? "border-accent bg-accent" : "border-white/25",
                        )}
                      >
                        {s.done && <Check className="h-3 w-3 text-accent-foreground" aria-hidden="true" />}
                      </span>
                      <span className={cn("text-sm", s.done && "text-muted-foreground line-through")}>
                        {s.title}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={newSub}
                    onChange={(e) => setNewSub(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSubtask()}
                    placeholder="Add subtask"
                    className="w-full rounded-xl border border-white/10 bg-secondary/40 px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSubtask}
                    aria-label="Add subtask"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* delete */}
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete task
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* --------------------------------------------------------------- empty state */

function TasksEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <ClipboardList className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold">No tasks yet</h2>
      <p className="mt-1 max-w-[15rem] text-sm text-muted-foreground">
        Capture what&apos;s on your mind and let ARIA help you stay on track.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-semibold text-primary-foreground glow-primary"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add your first task
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ shared UI */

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

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </p>
  )
}

function EditorRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  )
}
