import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { apiClient } from "@/api/client"
import { useAuthStore } from "@/store/authStore"
import { Header } from "@/components/layout/Header"

interface LoginForm {
  email: string
  password: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, formState } = useForm<LoginForm>({
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = async (values: LoginForm) => {
    setError(null)
    try {
      const response = await apiClient.post("/auth/login", values)
      setTokens(response.data.access_token, response.data.refresh_token)
      const profile = await apiClient.get("/auth/me")
      setUser(profile.data)
      navigate("/dashboard")
    } catch (err: unknown) {
      setError("Échec de la connexion. Vérifiez vos identifiants.")
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
        <Header title="Connexion" subtitle="Accédez à votre espace CampusHub" />

        <form className="space-y-5 mt-8" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              {...register("email", { required: true })}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
            <input
              type="password"
              {...register("password", { required: true })}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            {formState.isSubmitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
            Inscrivez-vous
          </Link>
        </p>
      </div>
    </div>
  )
}
