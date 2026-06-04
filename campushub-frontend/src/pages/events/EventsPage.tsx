import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function EventsPage() {
  const queryClient = useQueryClient()

  const { data: events } = useQuery<any[]>({
    queryKey: ["events"],
    queryFn: () => apiClient.get("/events").then((res: { data: any }) => res.data),
    retry: false,
  })

  const { data: recommendations } = useQuery<any[]>({
    queryKey: ["eventRecommendations"],
    queryFn: () => apiClient.get("/events/recommended").then((res: { data: any }) => res.data),
    retry: false,
  })

  const registerMutation = useMutation({
    mutationFn: (eventId: string) => apiClient.post(`/events/${eventId}/register`).then((res: { data: any }) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  })

  return (
    <div className="p-6">
      <Header title="Événements" subtitle="Inscrivez-vous aux événements CampusHub" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Inscrivez-vous ou ajoutez un nouvel événement à la communauté.</p>
        <Link
          to="/events/create"
          className="inline-flex rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
        >
          Créer un événement
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-8">
        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Événements disponibles</h2>
          <div className="mt-5 space-y-4">
            {events?.map((event: any) => (
              <div key={event.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{event.title}</p>
                    <p className="text-sm text-slate-500">{event.location ?? "Lieu non défini"}</p>
                    <p className="mt-2 text-sm text-primary-600 hover:text-primary-700">
                      <Link to={`/events/${event.id}`}>Voir les détails</Link>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => registerMutation.mutate(event.id)}
                    className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
                  >
                    S'inscrire
                  </button>
                </div>
              </div>
            ))}
            {!events?.length && <p className="text-sm text-slate-500">Aucun événement disponible.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recommandations</h2>
          <div className="mt-5 space-y-4">
            {recommendations?.map((event: any) => (
              <div key={event.event_id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{event.title}</p>
                <p className="mt-1 text-sm text-slate-500">{event.description ?? "Pas de description"}</p>
              </div>
            ))}
            {!recommendations?.length && <p className="text-sm text-slate-500">Aucune recommandation pour le moment.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
