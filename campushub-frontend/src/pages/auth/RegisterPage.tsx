import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { apiClient } from "@/api/client"
import { useAuthStore } from "@/store/authStore"
import { Header } from "@/components/layout/Header"

interface RegisterForm {
  first_name: string
  last_name: string
  email: string
  password: string
  promotion: string
  specialty: string
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, formState } = useForm<RegisterForm>({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      promotion: "",
      specialty: "",
    },
  })

  const onSubmit = async (values: RegisterForm) => {
    setError(null)
    try {
      await apiClient.post("/auth/register", {
        ...values,
        role: "student",
        promotion: values.promotion || null,
        specialty: values.specialty || null,
      })

      const loginResponse = await apiClient.post("/auth/login", {
        email: values.email,
        password: values.password,
      })

      setTokens(loginResponse.data.access_token, loginResponse.data.refresh_token)
      const profile = await apiClient.get("/auth/me")
      setUser(profile.data)
      navigate("/dashboard")
    } catch (err: unknown) {
      setError("Impossible de créer le compte. Vérifiez vos informations.")
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
        <Header title="Inscription" subtitle="Rejoignez CampusHub" />

        <form className="space-y-5 mt-8" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Prénom</label>
              <input
                type="text"
                {...register("first_name", { required: true })}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Nom</label>
              <input
                type="text"
                {...register("last_name", { required: true })}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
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
                {...register("password", { required: true, minLength: 8 })}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Promotion</label>
              <input
                type="text"
                {...register("promotion")}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Spécialité</label>
              <input
                type="text"
                {...register("specialty")}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            {formState.isSubmitting ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Déjà un compte ?{' '}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Connectez-vous
          </Link>
        </p>
      </div>
    </div>
  )
}
