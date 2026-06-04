import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function CreateClubPage() {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [logoUrl, setLogoUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/clubs", {
        name,
        description: description || null,
        logo_url: logoUrl || null,
      }),
    onSuccess: () => navigate("/clubs"),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de créer le club."),
  })

  return (
    <div className="p-6">
      <Header title="Créer un club" subtitle="Ajoutez un nouveau club CampusHub" />

      <div className="mt-8 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-900">Nom du club *</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              placeholder="Nom du club"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              rows={4}
              placeholder="Décrivez le club"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Logo URL</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(event) => setLogoUrl(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              placeholder="https://example.com/logo.png"
            />
          </div>

          <button
            type="button"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending || !name.trim()}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createMutation.isPending ? "Création en cours..." : "Créer le club"}
          </button>
        </div>
      </div>
    </div>
  )
}
