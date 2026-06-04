import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ProjectsPage() {
  const queryClient = useQueryClient()

  const { data: projects } = useQuery<any[]>({
    queryKey: ["projects"],
    queryFn: () => apiClient.get("/projects").then((res: { data: any }) => res.data),
    retry: false,
  })

  const applyMutation = useMutation({
    mutationFn: (projectId: string) => apiClient.post(`/projects/${projectId}/apply`).then((res: { data: any }) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  })

  return (
    <div className="p-6">
      <Header title="Projets" subtitle="Découvrez les projets disponibles" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Browse the latest campus projects.</p>
        <Link
          to="/projects/create"
          className="inline-flex rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
        >
          Créer un projet
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {projects?.map((project: any) => (
          <div key={project.id} className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link to={`/projects/${project.id}`} className="text-xl font-semibold text-slate-900 hover:text-primary-600">
                  {project.title}
                </Link>
                <p className="mt-2 text-sm text-slate-500">{project.description ?? "Pas de description"}</p>
              </div>
              <div className="flex flex-col sm:items-end gap-3">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
                  {project.status}
                </span>
                <button
                  type="button"
                  onClick={() => applyMutation.mutate(project.id)}
                  className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all"
                >
                  {applyMutation.isPending ? "Postuler..." : "Postuler"}
                </button>
              </div>
            </div>
          </div>
        ))}

        {!projects?.length && (
          <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm text-slate-500">
            Aucun projet trouvé pour le moment.
          </div>
        )}
      </div>
    </div>
  )
}
