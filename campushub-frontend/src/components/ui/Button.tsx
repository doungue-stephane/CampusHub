import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"
import { forwardRef } from "react"
import type { ButtonHTMLAttributes } from "react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}

const variants = {
  primary:   "bg-primary-600 text-white hover:bg-primary-700 shadow-sm",
  secondary: "bg-surface-100 text-slate-700 hover:bg-surface-200",
  ghost:     "text-slate-600 hover:bg-surface-100",
  danger:    "bg-red-600 text-white hover:bg-red-700 shadow-sm",
  outline:   "border border-surface-200 text-slate-700 hover:bg-surface-50",
}

const sizes = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-base gap-2",
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-medium rounded-xl",
          "transition-all duration-150 focus:outline-none focus:ring-2",
          "focus:ring-primary-500 focus:ring-offset-1",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    )
  }
)

Button.displayName = "Button"
