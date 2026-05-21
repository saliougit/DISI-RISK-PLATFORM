"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface DataTablePaginationState {
  currentPage: number
  pageSize: number
  totalPages: number
  startIndex: number
  endIndex: number
  currentItems: any[]
}

interface UseDataTablePaginationProps<T> {
  items: T[]
  defaultPageSize?: number
}

export function useDataTablePagination<T>({
  items,
  defaultPageSize = 5,
}: UseDataTablePaginationProps<T>): [DataTablePaginationState, { setCurrentPage: (page: number) => void; setPageSize: (size: number) => void }] {
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)

  const totalPages = Math.ceil(items.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const currentItems = items.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  return [
    { currentPage, pageSize, totalPages, startIndex, endIndex, currentItems },
    { setCurrentPage: handlePageChange, setPageSize: handlePageSizeChange }
  ]
}

interface PaginationFooterProps {
  totalItems: number
  currentPage: number
  totalPages: number
  pageSize: number
  startIndex: number
  endIndex: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export function PaginationFooter({
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  startIndex,
  endIndex,
  onPageChange,
  onPageSizeChange,
}: PaginationFooterProps) {
  return (
    <div className="border-t bg-card rounded-b-xl">
      <div className="flex items-center justify-between gap-4 px-6 py-3">
        {/* Left: Page Size Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Afficher</span>
          <Select value={pageSize.toString()} onValueChange={(v) => onPageSizeChange(parseInt(v))}>
            <SelectTrigger className="w-16 h-8 text-xs rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground">éléments</span>
        </div>

        {/* Right: Page Info & Navigation */}
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">
            {totalItems === 0 ? "Aucun élément" : `${startIndex + 1}–${Math.min(endIndex, totalItems)} sur ${totalItems}`}
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="h-8 px-2 rounded-lg"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <span className="text-xs font-medium text-muted-foreground px-3 py-1 rounded-lg bg-muted/50">
                {currentPage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="h-8 px-2 rounded-lg"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
