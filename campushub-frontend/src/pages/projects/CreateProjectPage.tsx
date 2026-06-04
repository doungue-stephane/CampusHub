import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function CreateProjectPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [projectType, setProjectType] = useState("open_innovation")
  const [teamSize, setTeamSize] = useState(4)
  const [durationWeeks, setDurationWeeks] = useState(8)
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/projects", {
        title,
        description: description || null,
        type: projectType,
        team_size_target: teamSize || null,
        duration_weeks: durationWeeks || null,
      }),
    onSuccess: () => navigate("/projects"),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de créer le projet."),
  })

  return (
    <div className="p-6">
      <Header title="Créer un projet" subtitle="Publiez un nouveau projet campus" />

      <div className="mt-8 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-900">Titre *</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              placeholder="Titre du projet"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              rows={5}
              placeholder="Décrivez le projet"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-slate-900">Type de projet</label>
              <select
                value={projectType}
                onChange={(event) => setProjectType(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                <option value="open_innovation">Open innovation</option>
                <option value="personal">Personnel</option>
                <option value="club">Club</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900">Taille d'équipe</label>
              <input
                type="number"
                min={1}
                value={teamSize}
                onChange={(event) => setTeamSize(Number(event.target.value))}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900">Durée (semaines)</label>
              <input
                type="number"
                min={1}
                value={durationWeeks}
                onChange={(event) => setDurationWeeks(Number(event.target.value))}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending || !title.trim()}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createMutation.isPending ? "Création en cours..." : "Créer le projet"}
          </button>
        </div>
      </div>
    </div>
  )
}
