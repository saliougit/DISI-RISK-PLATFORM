import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: "up" | "down" | "neutral"
  trendValue?: string
  variant?: "default" | "critical" | "warning" | "success"
}

export function KpiCard({ title, value, description, icon: Icon, trend, trendValue, variant = "default" }: KpiCardProps) {
  return (
    <Card className={cn(
      "overflow-hidden transition-all hover:shadow-md",
      variant === "critical" && "border-l-4 border-l-destructive",
      variant === "warning" && "border-l-4 border-l-orange-500",
      variant === "success" && "border-l-4 border-l-green-500",
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          <div className={cn(
            "rounded-full p-3",
            variant === "default" && "bg-primary/10",
            variant === "critical" && "bg-destructive/10",
            variant === "warning" && "bg-orange-100 dark:bg-orange-900/20",
            variant === "success" && "bg-green-100 dark:bg-green-900/20",
          )}>
            <Icon className={cn(
              "h-6 w-6",
              variant === "default" && "text-primary",
              variant === "critical" && "text-destructive",
              variant === "warning" && "text-orange-500",
              variant === "success" && "text-green-500",
            )} />
          </div>
        </div>
        {trend && trendValue && (
          <div className="mt-4 flex items-center gap-1 text-xs">
            {trend === "up" ? (
              <TrendingUp className="h-3 w-3 text-green-500" />
            ) : trend === "down" ? (
              <TrendingDown className="h-3 w-3 text-destructive" />
            ) : null}
            <span className={cn(
              trend === "up" && "text-green-500",
              trend === "down" && "text-destructive",
              trend === "neutral" && "text-muted-foreground",
            )}>
              {trendValue}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
