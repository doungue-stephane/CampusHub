import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function EditProjectPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [projectType, setProjectType] = useState("open_innovation")
  const [teamSize, setTeamSize] = useState(1)
  const [durationWeeks, setDurationWeeks] = useState(1)
  const [status, setStatus] = useState("open")
  const [error, setError] = useState<string | null>(null)

  const { data: project } = useQuery<any>({
    queryKey: ["project", id],
    queryFn: () => apiClient.get(`/projects/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  useEffect(() => {
    if (!project) return
    setTitle(project.title ?? "")
    setDescription(project.description ?? "")
    setProjectType(project.type ?? "open_innovation")
    setTeamSize(project.team_size_target ?? 1)
    setDurationWeeks(project.duration_weeks ?? 1)
    setStatus(project.status ?? "open")
  }, [project])

  const updateMutation = useMutation({
    mutationFn: () =>
      apiClient.put(`/projects/${id}`, {
        title,
        description: description || null,
        type: projectType,
        team_size_target: teamSize || null,
        duration_weeks: durationWeeks || null,
        status,
      }),
    onSuccess: () => navigate(`/projects/${id}`),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de mettre à jour le projet."),
  })

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/projects/${id}`),
    onSuccess: () => navigate("/projects"),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de supprimer le projet."),
  })

  if (!id) {
    return <div className="p-6">Projet introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Modifier le projet" subtitle={project?.title ?? "Chargement..."} />

      <div className="mt-8 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-900">Titre</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              rows={5}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-slate-900">Type</label>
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
              <label className="block text-sm font-semibold text-slate-900">Taille cible</label>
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

          <div>
            <label className="block text-sm font-semibold text-slate-900">Statut</label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            >
              <option value="open">Ouvert</option>
              <option value="in_progress">En cours</option>
              <option value="closed">Clos</option>
            </select>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending || !title.trim()}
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
              {deleteMutation.isPending ? "Suppression..." : "Supprimer le projet"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
