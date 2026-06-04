import { useMemo, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  const { data: project } = useQuery<any>({
    queryKey: ["project", id],
    queryFn: () => apiClient.get(`/projects/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: matches } = useQuery<any[]>({
    queryKey: ["projectMatches", id],
    queryFn: () => apiClient.get(`/projects/${id}/matches`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const { data: members } = useQuery<any[]>({
    queryKey: ["projectMembers", id],
    queryFn: () => apiClient.get(`/projects/${id}/members`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  const applyMutation = useMutation({
    mutationFn: () => apiClient.post(`/projects/${id}/apply`).then((res: { data: any }) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", id] })
      queryClient.invalidateQueries({ queryKey: ["projects"] })
      queryClient.invalidateQueries({ queryKey: ["projectMembers", id] })
    },
    onError: () => setError("Impossible de postuler pour ce projet."),
  })

  const formattedSkills = useMemo(
    () => project?.required_skills ?? [],
    [project]
  )

  if (!id) {
    return <div className="p-6">Projet introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Détail du projet" subtitle={project?.title ?? "Chargement..."} />

      <div className="mt-8 space-y-6">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Statut</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">{project?.status ?? "—"}</p>
            </div>
            <button
              type="button"
              disabled={applyMutation.isPending}
              onClick={() => applyMutation.mutate()}
              className="rounded-2xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              {applyMutation.isPending ? "Postulation..." : "Postuler à ce projet"}
            </button>
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          <div className="mt-6 space-y-4 text-slate-600">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Description</h3>
              <p className="mt-2">{project?.description ?? "Aucune description disponible."}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Compétences requises</h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {formattedSkills.length ? (
                  formattedSkills.map((skill: any) => (
                    <div key={`${skill.skill_id}-${skill.level}`} className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
                      {skill.skill_id} • {skill.level}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">Aucune compétence requise renseignée.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Top étudiants recommandés</h3>
            <div className="mt-4 space-y-3">
              {matches?.map((match: any) => (
                <div key={match.user_id} className="rounded-2xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">Étudiant</p>
                  <p className="text-sm text-slate-500">Score : {match.score_percent}%</p>
                </div>
              ))}
              {!matches?.length && <p className="text-sm text-slate-500">Aucun résultat de matching pour le moment.</p>}
            </div>
          </div>

          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Membres du projet</h3>
            <div className="mt-4 space-y-3">
              {members?.map((member: any) => (
                <div key={member.id} className="rounded-2xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">Membre {member.user_id}</p>
                  <p className="text-sm text-slate-500">Rôle : {member.role ?? "—"}</p>
                </div>
              ))}
              {!members?.length && <p className="text-sm text-slate-500">Aucun membre trouvé pour le moment.</p>}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Actions</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-500">
            <p>Vous pouvez postuler depuis ce projet ou revenir à la liste des projets.</p>
            <Link
              to="/projects"
              className="inline-flex rounded-2xl bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
            >
              Retour aux projets
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
