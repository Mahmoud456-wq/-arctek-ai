import {
  Home,
  CheckSquare,
  Timer,
  Repeat,
  Moon,
  LayoutGrid,
  NotebookPen,
  BookOpen,
  BarChart3,
  Calendar,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  href: string
}

export const primaryNav: NavItem[] = [
  { id: "home", label: "Home", icon: Home, href: "/" },
  { id: "tasks", label: "Tasks", icon: CheckSquare, href: "/tasks" },
  { id: "focus", label: "Focus", icon: Timer, href: "/focus" },
  { id: "habits", label: "Habits", icon: Repeat, href: "/habits" },
  { id: "sleep", label: "Sleep", icon: Moon, href: "/sleep" },
  { id: "more", label: "More", icon: LayoutGrid, href: "/more" },
]

export const moreMenuNav: NavItem[] = [
  { id: "aria", label: "ARIA Coach", icon: Sparkles, href: "/aria" },
  { id: "notes", label: "Notes", icon: NotebookPen, href: "/notes" },
  { id: "journal", label: "Journal", icon: BookOpen, href: "/journal" },
  { id: "analytics", label: "Analytics", icon: BarChart3, href: "/analytics" },
  { id: "calendar", label: "Calendar", icon: Calendar, href: "/calendar" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
]
