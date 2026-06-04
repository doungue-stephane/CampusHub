import { useParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ClubDetail() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data: club } = useQuery<any>({
    queryKey: ["club", id],
    queryFn: () => apiClient.get(`/clubs/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: members } = useQuery<any[]>({
    queryKey: ["clubMembers", id],
    queryFn: () => apiClient.get(`/clubs/${id}/members`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: kpis } = useQuery<any>({
    queryKey: ["clubKpis", id],
    queryFn: () => apiClient.get(`/clubs/${id}/kpis`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: offers } = useQuery<any[]>({
    queryKey: ["clubOffers", id],
    queryFn: () => apiClient.get(`/clubs/${id}/offers`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const joinMutation = useMutation({
    mutationFn: () => apiClient.post(`/clubs/${id}/join`).then((res: { data: any }) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["club", id] }),
  })

  const leaveMutation = useMutation({
    mutationFn: () => apiClient.post(`/clubs/${id}/leave`).then(() => null),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["club", id] }),
  })

  if (!id) {
    return <div className="p-6">Club introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Détail du club" subtitle={club?.name ?? "Chargement..."} />

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">{club?.name}</h2>
          <p className="mt-3 text-sm text-slate-500">{club?.description ?? "Aucune description disponible."}</p>
          <p className="mt-4 text-sm text-slate-400">Créé le : {club?.created_at ? new Date(club.created_at).toLocaleDateString() : "—"}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => joinMutation.mutate()}
              className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
            >
              Rejoindre
            </button>
            <button
              type="button"
              onClick={() => leaveMutation.mutate()}
              className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-all"
            >
              Quitter
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">KPIs</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-500">
            <p>Total membres : {kpis?.total_members ?? "—"}</p>
            <p>Membres actifs : {kpis?.active_members ?? "—"}</p>
            <p>Taux de rétention : {kpis?.retention_rate ? `${Math.round(kpis.retention_rate * 100)}%` : "—"}</p>
            <p>Offres ouvertes : {kpis?.open_offers ?? "—"}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Offres du club</h3>
        <div className="mt-4 space-y-4">
          {offers?.map((offer: any) => (
            <div key={offer.id} className="rounded-2xl border border-slate-200 p-4">
              <p className="font-semibold text-slate-900">{offer.title}</p>
              <p className="mt-1 text-sm text-slate-500">{offer.description ?? "Pas de description"}</p>
              <p className="mt-2 text-xs text-slate-400">Statut : {offer.status}</p>
            </div>
          ))}
          {!offers?.length && <p className="text-sm text-slate-500">Aucune offre disponible pour le moment.</p>}
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Membres</h3>
        <div className="mt-4 space-y-3">
          {members?.map((member: any) => (
            <div key={member.id} className="rounded-2xl border border-slate-200 p-4">
              <p className="font-semibold text-slate-900">Membre {member.user_id}</p>
              <p className="text-sm text-slate-500">Rôle : {member.role}</p>
            </div>
          ))}
          {!members?.length && <p className="text-sm text-slate-500">Aucun membre trouvé.</p>}
        </div>
      </div>
    </div>
  )
}
