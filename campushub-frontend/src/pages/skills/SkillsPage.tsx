import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function SkillsPage() {
  const queryClient = useQueryClient()
  const [selectedSkillId, setSelectedSkillId] = useState("")
  const [level, setLevel] = useState("beginner")

  const { data: mySkills } = useQuery<any[]>({
    queryKey: ["mySkills"],
    queryFn: () => apiClient.get("/skills/me").then((res: { data: any }) => res.data),
    retry: false,
  })

  const { data: allSkills } = useQuery<any[]>({
    queryKey: ["allSkills"],
    queryFn: () => apiClient.get("/skills").then((res: { data: any }) => res.data),
    retry: false,
  })

  const addSkillMutation = useMutation({
    mutationFn: () =>
      apiClient
        .post("/skills/me", { skill_id: selectedSkillId, level })
        .then((res: { data: any }) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mySkills"] })
      setSelectedSkillId("")
      setLevel("beginner")
    },
  })

  return (
    <div className="p-6">
      <Header title="Compétences" subtitle="Votre profil et le référentiel de compétences" />

      <div className="grid gap-6 lg:grid-cols-2 mt-8">
        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Mes compétences</h2>
          <div className="mt-5 space-y-4">
            {mySkills?.map((skill: any) => (
              <div key={skill.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{skill.skill_name}</p>
                <p className="mt-1 text-sm text-slate-500">Niveau : {skill.level}</p>
                <p className="mt-1 text-sm text-slate-400">Catégorie : {skill.skill_category}</p>
              </div>
            ))}
            {!mySkills?.length && <p className="text-sm text-slate-500">Aucune compétence ajoutée pour l'instant.</p>}
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Ajouter une compétence</h3>
            <div className="mt-4 space-y-4">
              <select
                value={selectedSkillId}
                onChange={(event) => setSelectedSkillId(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                <option value="">Sélectionner une compétence</option>
                {allSkills?.map((skill: any) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name} ({skill.category})
                  </option>
                ))}
              </select>

              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
                <option value="expert">Expert</option>
              </select>

              <button
                type="button"
                onClick={() => addSkillMutation.mutate()}
                disabled={!selectedSkillId || addSkillMutation.isPending}
                className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
              >
                {addSkillMutation.isPending ? "Ajout en cours..." : "Ajouter la compétence"}
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Référentiel de compétences</h2>
          <div className="mt-5 grid gap-3 max-h-[520px] overflow-y-auto">
            {allSkills?.map((skill: any) => (
              <div key={skill.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{skill.name}</p>
                <p className="mt-1 text-sm text-slate-500">Catégorie : {skill.category}</p>
              </div>
            ))}
            {!allSkills?.length && <p className="text-sm text-slate-500">Aucune compétence disponible.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
