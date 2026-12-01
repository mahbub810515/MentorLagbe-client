import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type StatAccent = "teal" | "emerald" | "sky" | "amber" | "violet"

const accentStyles: Record<StatAccent, string> = {
  teal: "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
}

export type DashboardStatCardProps = {
  title: string
  value: string | number
  hint?: string
  icon: LucideIcon
  accent?: StatAccent
}

export function DashboardStatCard({
  title,
  value,
  hint,
  icon: Icon,
  accent = "teal",
}: DashboardStatCardProps) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{title}</p>
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg",
              accentStyles[accent]
            )}
          >
            <Icon className="size-4.5" />
          </span>
        </div>

        <p className="text-2xl font-semibold tracking-tight text-foreground">
          {value}
        </p>

        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}
