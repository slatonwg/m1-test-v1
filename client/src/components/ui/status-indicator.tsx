import * as React from "react"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

type StatusVariant = "success" | "warning" | "error" | "info" | "neutral"

interface StatusIndicatorProps {
  variant: StatusVariant
  children: React.ReactNode
  icon?: LucideIcon
  className?: string
}

const statusClasses: Record<StatusVariant, string> = {
  success: "status-success",
  warning: "status-warning", 
  error: "status-error",
  info: "status-info",
  neutral: "bg-muted/50 text-muted-foreground border border-border"
}

export function StatusIndicator({
  variant,
  children,
  icon: Icon,
  className
}: StatusIndicatorProps) {
  return (
    <span className={cn("status-indicator", statusClasses[variant], className)}>
      {Icon && <Icon className="w-3 h-3 mr-1.5" aria-hidden="true" />}
      {children}
    </span>
  )
}

// Specific status components for common use cases
export function SuccessStatus({ children, icon, className }: Omit<StatusIndicatorProps, 'variant'>) {
  return <StatusIndicator variant="success" icon={icon} className={className}>{children}</StatusIndicator>
}

export function WarningStatus({ children, icon, className }: Omit<StatusIndicatorProps, 'variant'>) {
  return <StatusIndicator variant="warning" icon={icon} className={className}>{children}</StatusIndicator>
}

export function ErrorStatus({ children, icon, className }: Omit<StatusIndicatorProps, 'variant'>) {
  return <StatusIndicator variant="error" icon={icon} className={className}>{children}</StatusIndicator>
}

export function InfoStatus({ children, icon, className }: Omit<StatusIndicatorProps, 'variant'>) {
  return <StatusIndicator variant="info" icon={icon} className={className}>{children}</StatusIndicator>
}

export function NeutralStatus({ children, icon, className }: Omit<StatusIndicatorProps, 'variant'>) {
  return <StatusIndicator variant="neutral" icon={icon} className={className}>{children}</StatusIndicator>
}