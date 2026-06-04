import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function EventDetail() {
  const { id } = useParams<{ id: string }>()
  const [feedbackScore, setFeedbackScore] = useState(5)
  const [feedbackComment, setFeedbackComment] = useState("")
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const { data: event } = useQuery<any>({
    queryKey: ["event", id],
    queryFn: () => apiClient.get(`/events/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: analytics } = useQuery<any | null>({
    queryKey: ["eventAnalytics", id],
    queryFn: async () => {
      try {
        return await apiClient.get(`/events/${id}/analytics`).then((res: { data: any }) => res.data)
      } catch {
        return null
      }
    },
    enabled: !!id,
    retry: false,
  })

  const registerMutation = useMutation({
    mutationFn: () => apiClient.post(`/events/${id}/register`).then((res: { data: any }) => res.data),
    onSuccess: () => setSuccessMessage("Inscription réussie !"),
  })

  const cancelMutation = useMutation({
    mutationFn: () => apiClient.delete(`/events/${id}/register`).then((res: { data: any }) => res.data),
    onSuccess: () => setSuccessMessage("Désinscription réussie !"),
  })

  const feedbackMutation = useMutation({
    mutationFn: () =>
      apiClient
        .post(`/events/${id}/feedback`, { score: feedbackScore, comment: feedbackComment })
        .then((res: { data: any }) => res.data),
    onSuccess: () => {
      setSuccessMessage("Feedback envoyé avec succès !")
      setFeedbackComment("")
      setFeedbackScore(5)
    },
  })

  if (!id) {
    return <div className="p-6">Événement introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Détail de l’événement" subtitle={event?.title ?? "Chargement..."} />

      {successMessage && (
        <div className="mb-6 rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {successMessage}
        </div>
      )}

      <div className="space-y-6">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Statut</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">{event?.status ?? "—"}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={registerMutation.isPending}
                onClick={() => registerMutation.mutate()}
                className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
              >
                S'inscrire
              </button>
              <button
                type="button"
                disabled={cancelMutation.isPending}
                onClick={() => cancelMutation.mutate()}
                className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-all disabled:cursor-not-allowed disabled:opacity-60"
              >
                Se désinscrire
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-slate-600">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Description</h3>
              <p className="mt-2">{event?.description ?? "Aucune description disponible."}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">Lieu</p>
                <p className="mt-2 text-slate-600">{event?.location ?? "Non renseigné"}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Capacité</p>
                <p className="mt-2 text-slate-600">{event?.capacity ?? "Illimitée"}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">Début</p>
                <p className="mt-2 text-slate-600">{event?.starts_at ? new Date(event.starts_at).toLocaleString() : "—"}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Fin</p>
                <p className="mt-2 text-slate-600">{event?.ends_at ? new Date(event.ends_at).toLocaleString() : "—"}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Tags</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {event?.tags?.length ? (
                  event.tags.map((tag: string) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Aucun tag</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {analytics && (
          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Analytics</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-slate-500">
              <div>
                <p className="font-semibold text-slate-900">Inscrits</p>
                <p className="mt-2">{analytics.total_registered}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Annulations</p>
                <p className="mt-2">{analytics.total_cancelled}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Taux de remplissage</p>
                <p className="mt-2">{analytics.fill_rate !== null ? `${Math.round(analytics.fill_rate * 100)}%` : "—"}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Feedback moyen</p>
                <p className="mt-2">{analytics.average_feedback ? analytics.average_feedback.toFixed(1) : "—"}</p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Laisser un feedback</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900">Note</label>
              <select
                value={feedbackScore}
                onChange={(event) => setFeedbackScore(Number(event.target.value))}
                className="mt-2 w-32 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} étoile{value > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900">Commentaire</label>
              <textarea
                value={feedbackComment}
                onChange={(event) => setFeedbackComment(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                rows={4}
                placeholder="Votre avis sur l'événement..."
              />
            </div>
            <button
              type="button"
              onClick={() => feedbackMutation.mutate()}
              disabled={feedbackMutation.isPending}
              className="rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              {feedbackMutation.isPending ? "Envoi..." : "Envoyer le feedback"}
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <Link
            to="/events"
            className="inline-flex rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Retour aux événements
          </Link>
        </div>
      </div>
    </div>
  )
}
