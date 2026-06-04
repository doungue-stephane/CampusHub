import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | null): string {
  if (!date) return "—"
  return format(new Date(date), "dd MMM yyyy", { locale: fr })
}

export function formatDateTime(date: string | null): string {
  if (!date) return "—"
  return format(new Date(date), "dd MMM yyyy à HH:mm", { locale: fr })
}

export function formatRelative(date: string | null): string {
  if (!date) return "—"
  return formatDistanceToNow(new Date(date), { locale: fr, addSuffix: true })
}

export function getInitials(firstName?: string | null, lastName?: string | null): string {
  const f = firstName?.[0] ?? ""
  const l = lastName?.[0] ?? ""
  return `${f}${l}`.toUpperCase() || "?"
}

export function getLevelColor(level: string): string {
  const colors: Record<string, string> = {
    beginner:     "bg-slate-100 text-slate-600",
    intermediate: "bg-blue-100 text-blue-700",
    advanced:     "bg-primary-100 text-primary-700",
    expert:       "bg-emerald-100 text-emerald-700",
  }
  return colors[level] ?? "bg-slate-100 text-slate-600"
}

export function getLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    beginner:     "Débutant",
    intermediate: "Intermédiaire",
    advanced:     "Avancé",
    expert:       "Expert",
  }
  return labels[level] ?? level
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    open:         "bg-emerald-100 text-emerald-700",
    in_progress:  "bg-blue-100 text-blue-700",
    closed:       "bg-slate-100 text-slate-500",
    active:       "bg-emerald-100 text-emerald-700",
    paused:       "bg-amber-100 text-amber-700",
    completed:    "bg-slate-100 text-slate-500",
    published:    "bg-emerald-100 text-emerald-700",
    cancelled:    "bg-red-100 text-red-600",
    draft:        "bg-slate-100 text-slate-500",
    pending:      "bg-amber-100 text-amber-700",
    accepted:     "bg-emerald-100 text-emerald-700",
    rejected:     "bg-red-100 text-red-600",
    registered:   "bg-emerald-100 text-emerald-700",
    waitlist:     "bg-amber-100 text-amber-700",
  }
  return colors[status] ?? "bg-slate-100 text-slate-600"
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    open:         "Ouvert",
    in_progress:  "En cours",
    closed:       "Fermé",
    active:       "Actif",
    paused:       "En pause",
    completed:    "Terminé",
    published:    "Publié",
    cancelled:    "Annulé",
    draft:        "Brouillon",
    pending:      "En attente",
    accepted:     "Accepté",
    rejected:     "Refusé",
    registered:   "Inscrit",
    waitlist:     "Liste d'attente",
  }
  return labels[status] ?? status
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    technical:     "Technique",
    soft:          "Soft skill",
    language:      "Langue",
    certification: "Certification",
  }
  return labels[category] ?? category
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    technical:     "bg-primary-100 text-primary-700",
    soft:          "bg-purple-100 text-purple-700",
    language:      "bg-teal-100 text-teal-700",
    certification: "bg-amber-100 text-amber-700",
  }
  return colors[category] ?? "bg-slate-100 text-slate-600"
}

export function scoreToColor(score: number): string {
  if (score >= 0.75) return "text-emerald-600"
  if (score >= 0.50) return "text-blue-600"
  if (score >= 0.25) return "text-amber-600"
  return "text-slate-400"
}

export function scoreToBarColor(score: number): string {
  if (score >= 0.75) return "bg-emerald-500"
  if (score >= 0.50) return "bg-blue-500"
  if (score >= 0.25) return "bg-amber-500"
  return "bg-slate-300"
}
