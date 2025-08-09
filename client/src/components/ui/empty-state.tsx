import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "./button"
import { LucideIcon } from "lucide-react"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    variant?: "default" | "secondary" | "outline"
  }
  className?: string
  children?: React.ReactNode
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  children
}: EmptyStateProps) {
  return (
    <div className={cn("empty-state", className)}>
      {Icon && <Icon className="empty-state-icon" aria-hidden="true" />}
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && (
        <Button
          onClick={action.onClick}
          variant={action.variant || "default"}
          className="cta-button"
        >
          {action.label}
        </Button>
      )}
      {children}
    </div>
  )
}

interface DataEmptyStateProps {
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function DataEmptyState({
  title = "No data available",
  description = "There's no data to display at the moment. Try refreshing or check back later.",
  action
}: DataEmptyStateProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={action}
      className="min-h-[200px]"
    />
  )
}

export function ErrorEmptyState({
  title = "Something went wrong",
  description = "We encountered an error loading this data. Please try again.",
  action
}: DataEmptyStateProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={action}
      className="min-h-[200px]"
    />
  )
}

export function LoadingEmptyState({
  title = "Loading...",
  description = "Please wait while we fetch your data."
}: Omit<DataEmptyStateProps, 'action'>) {
  return (
    <div className="empty-state min-h-[200px]">
      <div className="skeleton w-12 h-12 rounded-full mb-4"></div>
      <div className="skeleton-title w-32 mb-2"></div>
      <div className="skeleton-text w-48"></div>
    </div>
  )
}