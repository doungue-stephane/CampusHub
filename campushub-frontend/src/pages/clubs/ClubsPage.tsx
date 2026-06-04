import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ClubsPage() {
  const queryClient = useQueryClient()

  const { data: clubs } = useQuery<any[]>({
    queryKey: ["clubs"],
    queryFn: () => apiClient.get("/clubs").then((res: { data: any }) => res.data),
    retry: false,
  })

  const joinMutation = useMutation({
    mutationFn: (clubId: string) => apiClient.post(`/clubs/${clubId}/join`).then((res: { data: any }) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs"] }),
  })

  return (
    <div className="p-6">
      <Header title="Clubs" subtitle="Explorez les clubs CampusHub" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Retrouvez les clubs et rejoignez ceux qui vous intéressent.</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/clubs/benchmark"
            className="inline-flex rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-all"
          >
            Benchmark des clubs
          </Link>
          <Link
            to="/clubs/create"
            className="inline-flex rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
          >
            Créer un club
          </Link>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {clubs?.map((club: any) => (
          <div key={club.id} className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link to={`/clubs/${club.id}`} className="text-xl font-semibold text-slate-900 hover:text-primary-600">
                  {club.name}
                </Link>
                <p className="mt-2 text-sm text-slate-500">{club.description ?? "Aucune description"}</p>
              </div>
              <button
                type="button"
                onClick={() => joinMutation.mutate(club.id)}
                className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
              >
                Rejoindre
              </button>
            </div>
          </div>
        ))}

        {!clubs?.length && (
          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm text-slate-500">
            Aucun club trouvé pour le moment.
          </div>
        )}
      </div>
    </div>
  )
}
