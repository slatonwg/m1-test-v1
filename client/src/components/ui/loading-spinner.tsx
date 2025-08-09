import * as React from "react"
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  label?: string
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-6 h-6", 
  lg: "w-8 h-8"
}

export function LoadingSpinner({ 
  size = "md", 
  className,
  label = "Loading"
}: LoadingSpinnerProps) {
  return (
    <div 
      className={cn("animate-spin", sizeClasses[size], className)}
      role="status"
      aria-label={label}
    >
      <svg
        className="w-full h-full text-muted-foreground"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  )
}

interface LoadingDotsProps {
  className?: string
  label?: string
}

export function LoadingDots({ 
  className,
  label = "Loading"
}: LoadingDotsProps) {
  return (
    <div 
      className={cn("flex space-x-1", className)}
      role="status"
      aria-label={label}
    >
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"></div>
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.2s]"></div>
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.4s]"></div>
      <span className="sr-only">{label}</span>
    </div>
  )
}

interface PageLoadingProps {
  title?: string
  description?: string
}

export function PageLoading({ 
  title = "Loading...",
  description = "Please wait while we load your data."
}: PageLoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <LoadingSpinner size="lg" />
      <div className="text-center space-y-2">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}