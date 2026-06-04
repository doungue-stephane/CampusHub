import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function EditEventPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [capacity, setCapacity] = useState(50)
  const [status, setStatus] = useState("published")
  const [error, setError] = useState<string | null>(null)

  const { data: event } = useQuery<any>({
    queryKey: ["event", id],
    queryFn: () => apiClient.get(`/events/${id}`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
  })

  useEffect(() => {
    if (!event) return
    setTitle(event.title ?? "")
    setDescription(event.description ?? "")
    setLocation(event.location ?? "")
    setStartsAt(event.starts_at ? new Date(event.starts_at).toISOString().slice(0, 16) : "")
    setEndsAt(event.ends_at ? new Date(event.ends_at).toISOString().slice(0, 16) : "")
    setCapacity(event.capacity ?? 1)
    setStatus(event.status ?? "published")
  }, [event])

  const updateMutation = useMutation({
    mutationFn: () =>
      apiClient.put(`/events/${id}`, {
        title,
        description: description || null,
        location: location || null,
        starts_at: startsAt || null,
        ends_at: endsAt || null,
        capacity: capacity || null,
        status,
      }),
    onSuccess: () => navigate(`/events/${id}`),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de mettre à jour l'événement."),
  })

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/events/${id}`),
    onSuccess: () => navigate("/events"),
    onError: (err: any) => setError(err?.response?.data?.detail ?? "Impossible de supprimer l'événement."),
  })

  if (!id) {
    return <div className="p-6">Événement introuvable.</div>
  }

  return (
    <div className="p-6">
      <Header title="Modifier l'événement" subtitle={event?.title ?? "Chargement..."} />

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
              rows={4}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-900">Lieu</label>
              <input
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900">Capacité</label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(event) => setCapacity(Number(event.target.value))}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-900">Début</label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900">Fin</label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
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
              <option value="published">Publié</option>
              <option value="cancelled">Annulé</option>
              <option value="draft">Brouillon</option>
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
              {deleteMutation.isPending ? "Suppression..." : "Supprimer l'événement"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
