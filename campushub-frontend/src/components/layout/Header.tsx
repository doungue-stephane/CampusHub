import { Bell, Search } from "lucide-react"

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {

  return (
    <header className="h-16 bg-white border-b border-surface-200 flex items-center px-6 gap-4">

      {/* Title */}
      <div className="flex-1">
        <h1 className="text-xl font-bold text-slate-800 leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>

      {/* Search */}
      <div className="relative hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="search"
          placeholder="Rechercher..."
          className="pl-9 pr-4 py-2 text-sm bg-surface-100 border border-transparent
                     rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500
                     focus:bg-white focus:border-surface-200 w-56 transition-all"
        />
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-xl text-slate-500 hover:bg-surface-100 transition-all">
        <Bell className="w-5 h-5" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
      </button>

    </header>
  )
}
