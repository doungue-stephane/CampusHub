import { NavLink, useNavigate } from "react-router-dom"
import {
  LayoutDashboard, Briefcase, BookOpen,
  Users, Calendar, Star, LogOut, GraduationCap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/authStore"
import { Avatar } from "@/components/ui/Avatar"

const navItems = [
  { to: "/dashboard",  icon: LayoutDashboard, label: "Tableau de bord" },
  { to: "/skills",     icon: Star,            label: "Compétences"     },
  { to: "/projects",   icon: Briefcase,       label: "Projets"         },
  { to: "/mentoring",  icon: BookOpen,        label: "Mentorat"        },
  { to: "/clubs",      icon: Users,           label: "Clubs"           },
  { to: "/events",     icon: Calendar,        label: "Événements"      },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-surface-200 flex flex-col z-30">

      {/* Logo */}
      <div className="px-6 py-5 border-b border-surface-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-800 leading-tight">CampusHub</p>
            <p className="text-xs text-slate-400 leading-tight">Intelligence Artificielle</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-primary-50 text-primary-700"
                  : "text-slate-500 hover:bg-surface-100 hover:text-slate-700"
              )
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User profile */}
      <div className="px-3 py-4 border-t border-surface-200">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-surface-100 transition-all">
          <Avatar
            firstName={user?.first_name}
            lastName={user?.last_name}
            src={user?.avatar_url}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-700 truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-slate-400 truncate capitalize">
              {user?.role} {user?.promotion ? `· ${user.promotion}` : ""}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

    </aside>
  )
}
