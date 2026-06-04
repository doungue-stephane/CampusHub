import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AppLayout } from "@/components/layout/AppLayout"
import { useAuthStore } from "@/store/authStore"
import { apiClient } from "@/api/client"

// Pages Auth
import { LoginPage }    from "@/pages/auth/LoginPage"
import { RegisterPage } from "@/pages/auth/RegisterPage"

// Pages App
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { SkillsPage }    from "@/pages/skills/SkillsPage"
import { ProjectsPage }  from "@/pages/projects/ProjectsPage"
import { ProjectDetail } from "@/pages/projects/ProjectDetail"
import { CreateProjectPage } from "@/pages/projects/CreateProjectPage"
import { EditProjectPage }   from "@/pages/projects/EditProjectPage"
import { MentoringPage } from "@/pages/mentoring/MentoringPage"
import { ChatPage }      from "@/pages/mentoring/ChatPage"
import { ClubsPage }     from "@/pages/clubs/ClubsPage"
import { ClubDetail }    from "@/pages/clubs/ClubDetail"
import { ClubBenchmarkPage } from "@/pages/clubs/ClubBenchmarkPage"
import { CreateClubPage }    from "@/pages/clubs/CreateClubPage"
import { EditClubPage }      from "@/pages/clubs/EditClubPage"
import { EventsPage }        from "@/pages/events/EventsPage"
import { EventDetail }       from "@/pages/events/EventDetail"
import { CreateEventPage }   from "@/pages/events/CreateEventPage"
import { EditEventPage }     from "@/pages/events/EditEventPage"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated, user, setUser, logout } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated || user) return

    apiClient
      .get("/auth/me")
      .then((response) => setUser(response.data))
      .catch(() => logout())
  }, [isAuthenticated, user, setUser, logout])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Protected */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"           element={<DashboardPage />} />
            <Route path="/skills"              element={<SkillsPage />} />
            <Route path="/projects"            element={<ProjectsPage />} />
            <Route path="/projects/create"     element={<CreateProjectPage />} />
            <Route path="/projects/:id"        element={<ProjectDetail />} />
            <Route path="/projects/:id/edit"   element={<EditProjectPage />} />
            <Route path="/mentoring"           element={<MentoringPage />} />
            <Route path="/mentoring/chat/:id"  element={<ChatPage />} />
            <Route path="/clubs"               element={<ClubsPage />} />
            <Route path="/clubs/benchmark"     element={<ClubBenchmarkPage />} />
            <Route path="/clubs/create"        element={<CreateClubPage />} />
            <Route path="/clubs/:id"           element={<ClubDetail />} />
            <Route path="/clubs/:id/edit"      element={<EditClubPage />} />
            <Route path="/events"              element={<EventsPage />} />
            <Route path="/events/create"       element={<CreateEventPage />} />
            <Route path="/events/:id"          element={<EventDetail />} />
            <Route path="/events/:id/edit"     element={<EditEventPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
