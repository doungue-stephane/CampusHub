import { useState } from "react"
import { useParams } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { Header } from "@/components/layout/Header"

export function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const [message, setMessage] = useState("")

  const { data: messages, refetch } = useQuery<any[]>({
    queryKey: ["chatMessages", id],
    queryFn: () => apiClient.get(`/mentoring/pairs/${id}/messages`).then((res: { data: any }) => res.data),
    enabled: !!id,
    retry: false,
    refetchInterval: 5000,
  })

  const sendMessage = useMutation({
    mutationFn: () => apiClient.post(`/mentoring/pairs/${id}/messages`, { content: message }).then((res: { data: any }) => res.data),
    onSuccess: () => {
      setMessage("")
      refetch()
    },
  })

  return (
    <div className="p-6">
      <Header title="Chat de mentorat" subtitle={id ? `Paire ${id}` : "Chargement..."} />

      <div className="mt-8 rounded-3xl border border-surface-200 bg-white p-6 shadow-sm">
        <div className="space-y-4 max-h-[520px] overflow-y-auto">
          {messages?.map((messageItem: any) => (
            <div key={messageItem.id} className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-900">{messageItem.sender_id}</p>
              <p className="mt-2 text-sm text-slate-600">{messageItem.content}</p>
              <p className="mt-2 text-xs text-slate-400">{new Date(messageItem.sent_at).toLocaleString()}</p>
            </div>
          ))}
          {!messages?.length && <p className="text-sm text-slate-500">Aucun message pour le moment.</p>}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Votre message..."
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
          />
          <button
            type="button"
            onClick={() => sendMessage.mutate()}
            disabled={!message.trim() || sendMessage.isPending}
            className="rounded-2xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  )
}
