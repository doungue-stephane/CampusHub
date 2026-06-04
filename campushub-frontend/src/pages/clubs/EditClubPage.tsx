import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function EditClubPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [logoUrl, setLogoUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  const { data: club } = useQuery<any>({
    queryKey: ["club", id],
    queryFn: () => apiClient.get(`/clubs/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  useEffect(() => {
    if (!club) return
    setName(club.name ?? "")
    setDescription(club.description ?? "")
    setLogoUrl(club.logo_url ?? "")
  }, [club])

  const updateMutation = useMutation({
    mutationFn: () =>
      apiClient.put(`/clubs/${id}`, {
        name,
        description: description || null,
        logo_url: logoUrl || null,
      }),
    onSuccess: () => navigate(`/clubs/${id}`),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de mettre à jour le club."),
  })

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/clubs/${id}`),
    onSuccess: () => navigate("/clubs"),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de supprimer le club."),
  })

  if (!id) {
    return <div className="p-6">Club introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Modifier le club" subtitle={club?.name ?? "Chargement..."} />

      <div className="mt-8 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-900">Nom</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Logo URL</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(event) => setLogoUrl(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending || !name.trim()}
              className="rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updateMutation.isPending ? "Mise à jour..." : "Enregistrer"}
            </button>
            <button
              type="button"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteMutation.isPending ? "Suppression..." : "Supprimer le club"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
