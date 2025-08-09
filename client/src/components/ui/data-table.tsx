import * as React from "react"
import { cn } from "@/lib/utils"

interface DataTableProps {
  children: React.ReactNode
  className?: string
}

export function DataTable({ children, className }: DataTableProps) {
  return (
    <div className="overflow-auto">
      <table className={cn("data-table", className)}>
        {children}
      </table>
    </div>
  )
}

interface DataTableHeaderProps {
  children: React.ReactNode
  className?: string
}

export function DataTableHeader({ children, className }: DataTableHeaderProps) {
  return (
    <thead className={className}>
      {children}
    </thead>
  )
}

interface DataTableBodyProps {
  children: React.ReactNode
  className?: string
}

export function DataTableBody({ children, className }: DataTableBodyProps) {
  return (
    <tbody className={className}>
      {children}
    </tbody>
  )
}

interface DataTableRowProps {
  children: React.ReactNode
  className?: string
}

export function DataTableRow({ children, className }: DataTableRowProps) {
  return (
    <tr className={className}>
      {children}
    </tr>
  )
}

interface DataTableHeadProps {
  children: React.ReactNode
  className?: string
  sortable?: boolean
  onSort?: () => void
}

export function DataTableHead({ 
  children, 
  className, 
  sortable = false, 
  onSort 
}: DataTableHeadProps) {
  if (sortable) {
    return (
      <th 
        className={cn("cursor-pointer hover:bg-muted/80", className)}
        onClick={onSort}
        role="columnheader"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSort?.()
          }
        }}
      >
        {children}
      </th>
    )
  }

  return (
    <th className={className} role="columnheader">
      {children}
    </th>
  )
}

interface DataTableCellProps {
  children: React.ReactNode
  className?: string
}

export function DataTableCell({ children, className }: DataTableCellProps) {
  return (
    <td className={className}>
      {children}
    </td>
  )
}

// Pre-configured empty state for data tables
interface DataTableEmptyProps {
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function DataTableEmpty({
  title = "No data available",
  description = "There are no records to display at this time.",
  action
}: DataTableEmptyProps) {
  return (
    <tr>
      <td colSpan={100} className="py-16 text-center">
        <div className="flex flex-col items-center space-y-4">
          <h3 className="text-lg font-medium text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
          {action && (
            <button
              onClick={action.onClick}
              className="cta-button"
            >
              {action.label}
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}