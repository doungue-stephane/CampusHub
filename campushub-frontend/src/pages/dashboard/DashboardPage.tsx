import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "@/store/authStore"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function DashboardPage() {
  const user = useAuthStore((state) => state.user)

  const { data: mentorDashboard } = useQuery<any>({
    queryKey: ["mentorDashboard"],
    queryFn: () => apiClient.get("/mentoring/dashboard").then((res: { data: any }) => res.data),
    retry: false,
  })

  const { data: projectMatches } = useQuery<any[]>({
    queryKey: ["projectMatches"],
    queryFn: () => apiClient.get("/projects/my-matches").then((res: { data: any }) => res.data),
    retry: false,
  })

  const { data: eventRecommendations } = useQuery<any[]>({
    queryKey: ["eventRecommendations"],
    queryFn: () => apiClient.get("/events/recommended").then((res: { data: any }) => res.data),
    retry: false,
  })

  return (
    <div className="p-6">
      <Header
        title="Tableau de bord"
        subtitle={user ? `Bienvenue, ${user.first_name ?? user.email}` : "Chargement des informations..."}
      />

      <div className="grid gap-6 mt-8 lg:grid-cols-3">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Mentorat</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">
            {mentorDashboard ? mentorDashboard.active_pairs : "—"}
          </p>
          <p className="mt-2 text-sm text-slate-500">Paires actives</p>
        </div>
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Sessions</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">
            {mentorDashboard ? mentorDashboard.total_sessions : "—"}
          </p>
          <p className="mt-2 text-sm text-slate-500">Sessions planifiées</p>
        </div>
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Projets</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">
            {projectMatches ? projectMatches.length : "—"}
          </p>
          <p className="mt-2 text-sm text-slate-500">Recommandations</p>
        </div>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Projets recommandés</h2>
          <div className="mt-5 space-y-4">
            {projectMatches?.slice(0, 5).map((project: any) => (
              <Link
                key={project.project_id}
                to={`/projects/${project.project_id}`}
                className="block rounded-2xl border border-slate-200 p-4 transition hover:border-primary-500"
              >
                <p className="font-semibold text-slate-900">{project.title}</p>
                <p className="mt-1 text-sm text-slate-500">Score IA : {project.score_percent}%</p>
              </Link>
            ))}
            {!projectMatches?.length && <p className="text-sm text-slate-500">Aucune recommandation disponible.</p>}
          </div>
        </div>

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Événements recommandés</h2>
          <div className="mt-5 space-y-4">
            {eventRecommendations?.slice(0, 5).map((event: any) => (
              <div key={event.event_id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{event.title}</p>
                <p className="mt-1 text-sm text-slate-500">Score : {Math.round((event.relevance_score ?? 0) * 100)}%</p>
              </div>
            ))}
            {!eventRecommendations?.length && <p className="text-sm text-slate-500">Aucune recommandation disponible.</p>}
          </div>
        </div>
      </section>
    </div>
  )
}
