import * as React from "react"
import { ChevronRight, Home } from "lucide-react"
import { cn } from "@/lib/utils"

interface BreadcrumbItem {
  label: string
  href?: string
  current?: boolean
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  showHome?: boolean
  className?: string
}

export function Breadcrumb({ 
  items, 
  showHome = true, 
  className 
}: BreadcrumbProps) {
  const allItems = showHome 
    ? [{ label: "Home", href: "/" }, ...items]
    : items

  return (
    <nav 
      aria-label="Breadcrumb"
      className={cn("flex items-center space-x-2 text-sm", className)}
    >
      <ol className="flex items-center space-x-2">
        {allItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && (
              <ChevronRight 
                className="w-4 h-4 text-muted-foreground mx-2" 
                aria-hidden="true" 
              />
            )}
            
            {item.current ? (
              <span 
                className="font-medium text-foreground"
                aria-current="page"
              >
                {item.label}
              </span>
            ) : item.href ? (
              <a
                href={item.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {index === 0 && showHome ? (
                  <span className="flex items-center">
                    <Home className="w-4 h-4 mr-1" aria-hidden="true" />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
              </a>
            ) : (
              <span className="text-muted-foreground">
                {index === 0 && showHome ? (
                  <span className="flex items-center">
                    <Home className="w-4 h-4 mr-1" aria-hidden="true" />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

interface SimpleBreadcrumbProps {
  current: string
  parent?: { label: string; href: string }
  className?: string
}

export function SimpleBreadcrumb({ 
  current, 
  parent, 
  className 
}: SimpleBreadcrumbProps) {
  const items: BreadcrumbItem[] = [
    ...(parent ? [parent] : []),
    { label: current, current: true }
  ]

  return <Breadcrumb items={items} className={className} />
}