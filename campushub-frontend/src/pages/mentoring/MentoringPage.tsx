import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useAuthStore } from "@/store/authStore"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function MentoringPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  const { data: pairs } = useQuery<any[]>({
    queryKey: ["mentoringPairs"],
    queryFn: () => apiClient.get("/mentoring/pairs/me").then((res: { data: any }) => res.data),
    retry: false,
  })

  const { data: suggestions } = useQuery<any[]>({
    queryKey: ["mentorSuggestions"],
    queryFn: () => apiClient.get("/mentoring/suggestions").then((res: { data: any }) => res.data),
    retry: false,
  })

  const requestPairMutation = useMutation({
    mutationFn: (mentorId: string) =>
      apiClient
        .post("/mentoring/pairs", {
          mentor_id: mentorId,
          mentee_id: user?.id,
        })
        .then((res: { data: any }) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentoringPairs"] }),
  })

  return (
    <div className="p-6">
      <Header title="Mentorat" subtitle="Suivez vos paires et découvrez des recommandations" />

      <div className="grid gap-6 lg:grid-cols-2 mt-8">
        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Mes paires</h2>
          <div className="mt-5 space-y-4">
            {pairs?.map((pair: any) => (
              <div key={pair.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">Paire {pair.id}</p>
                    <p className="text-sm text-slate-500">Statut : {pair.status}</p>
                  </div>
                  <Link
                    to={`/mentoring/chat/${pair.id}`}
                    className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    Ouvrir chat
                  </Link>
                </div>
              </div>
            ))}
            {!pairs?.length && <p className="text-sm text-slate-500">Vous n'avez pas encore de paire de mentorat.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Suggestions</h2>
          <div className="mt-5 space-y-4">
            {suggestions?.map((suggestion: any) => (
              <div key={suggestion.user_id || suggestion.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{suggestion.user_id ?? "Mentor"}</p>
                    <p className="mt-1 text-sm text-slate-500">Score : {Math.round((suggestion.match_score ?? 0) * 100)}%</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => requestPairMutation.mutate(suggestion.user_id)}
                    disabled={!user?.id || requestPairMutation.isPending}
                    className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Demander une connexion
                  </button>
                </div>
              </div>
            ))}
            {!suggestions?.length && <p className="text-sm text-slate-500">Aucune suggestion disponible pour le moment.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
