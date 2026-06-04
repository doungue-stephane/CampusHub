import { cn } from "@/lib/utils"
import { scoreToBarColor } from "@/lib/utils"

interface ScoreBarProps {
  score: number        // 0 à 1
  showPercent?: boolean
  className?: string
}

export function ScoreBar({ score, showPercent = true, className }: ScoreBarProps) {
  const percent = Math.round(score * 100)
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex-1 h-2 bg-surface-200 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", scoreToBarColor(score))}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showPercent && (
        <span className="text-xs font-semibold text-slate-600 w-8 text-right">
          {percent}%
        </span>
      )}
    </div>
  )
}
