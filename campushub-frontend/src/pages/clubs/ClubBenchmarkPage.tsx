import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ClubBenchmarkPage() {
  const { data: benchmark } = useQuery<any[]>({
    queryKey: ["clubBenchmark"],
    queryFn: () => apiClient.get("/clubs/benchmark").then((res: { data: any }) => res.data),
    retry: false,
  })

  return (
    <div className="p-6">
      <Header title="Benchmark des clubs" subtitle="Comparez les clubs selon leurs KPIs" />

      <div className="mt-8 space-y-4">
        {benchmark?.map((club: any) => (
          <div key={club.club_id} className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xl font-semibold text-slate-900">{club.club_name}</p>
                <p className="mt-2 text-sm text-slate-500">Rang #{club.rank}</p>
              </div>
              <Link
                to={`/clubs/${club.club_id}`}
                className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
              >
                Voir le club
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm text-slate-500">
              <p>Membres : {club.total_members}</p>
              <p>Membres actifs : {club.active_members}</p>
              <p>Offres ouvertes : {club.open_offers}</p>
            </div>
          </div>
        ))}
        {!benchmark?.length && (
          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm text-slate-500">
            Aucun benchmark disponible.
          </div>
        )}
      </div>
    </div>
  )
}
