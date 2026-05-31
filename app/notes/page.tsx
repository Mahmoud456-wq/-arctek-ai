import { NotesScreen } from "@/components/notes-screen"

export const metadata = {
  title: "Notes — Arctek AI",
  description: "Capture ideas, meetings, and thoughts with ARIA-powered note actions.",
}

export default function NotesPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md">
      <NotesScreen />
    </main>
  )
}
