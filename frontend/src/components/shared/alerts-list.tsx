"use client"

import { AlertTriangle, AlertCircle, CheckCircle, Info, ArrowRight } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export interface AlertItem {
  id: string
  variant: "critical" | "warning" | "info" | "success"
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}

interface AlertsListProps {
  alerts: AlertItem[]
  onDismiss?: (id: string) => void
}

const variantConfig = {
  critical: {
    icon: AlertTriangle,
    variant: "destructive" as const,
  },
  warning: {
    icon: AlertCircle,
    variant: "warning" as const,
  },
  info: {
    icon: Info,
    variant: "info" as const,
  },
  success: {
    icon: CheckCircle,
    variant: "success" as const,
  },
}

export function AlertsList({ alerts, onDismiss }: AlertsListProps) {
  if (alerts.length === 0) return null

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const config = variantConfig[alert.variant]
        const Icon = config.icon

        return (
          <Alert key={alert.id} variant={config.variant} className="flex items-start justify-between gap-4">
            <div className="flex gap-3 flex-1">
              <Icon className="h-5 w-5 mt-0.5 shrink-0" />
              <div className="flex-1">
                {alert.title && <AlertTitle className="text-sm">{alert.title}</AlertTitle>}
                <AlertDescription>{alert.message}</AlertDescription>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {alert.action && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={alert.action.onClick}
                  className="h-8 text-xs gap-1"
                >
                  {alert.action.label}
                  <ArrowRight className="h-3 w-3" />
                </Button>
              )}
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDismiss(alert.id)}
                  className="h-8 px-2"
                >
                  ✕
                </Button>
              )}
            </div>
          </Alert>
        )
      })}
    </div>
  )
}
