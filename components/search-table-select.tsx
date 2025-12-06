"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SearchColumn {
  key: string
  header: string
  render?: (item: Record<string, unknown>) => React.ReactNode
}

interface SearchTableSelectProps {
  data: Record<string, unknown>[]
  columns: SearchColumn[]
  value: string | number | null
  onChange: (value: string | number) => void
  getRowId: (item: Record<string, unknown>) => string | number
  getDisplayValue: (item: Record<string, unknown>) => string
  placeholder?: string
  title: string
  searchKey: string
  disabled?: boolean
}

export function SearchTableSelect({
  data,
  columns,
  value,
  onChange,
  getRowId,
  getDisplayValue,
  placeholder = "Seleccionar...",
  title,
  searchKey,
  disabled,
}: SearchTableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const pageSize = 5

  const selectedItem = useMemo(() => {
    return data.find((item) => getRowId(item) === value)
  }, [data, value, getRowId])

  const filteredData = useMemo(() => {
    if (!search) return data
    return data.filter((item) =>
      String(item[searchKey] ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
  }, [data, search, searchKey])

  const totalPages = Math.ceil(filteredData.length / pageSize)
  const paginatedData = filteredData.slice((page - 1) * pageSize, page * pageSize)

  const handleSelect = (item: Record<string, unknown>) => {
    onChange(getRowId(item))
    setOpen(false)
    setSearch("")
    setPage(1)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full justify-start font-normal bg-transparent" disabled={disabled}>
          {selectedItem ? getDisplayValue(selectedItem) : placeholder}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Seleccionar {title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-9"
            />
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12"></TableHead>
                  {columns.map((col) => (
                    <TableHead key={col.key}>{col.header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length + 1} className="text-center text-muted-foreground py-8">
                      No se encontraron resultados
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((item) => {
                    const isSelected = getRowId(item) === value
                    return (
                      <TableRow
                        key={String(getRowId(item))}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-muted/50",
                          isSelected && "bg-primary/10",
                        )}
                        onClick={() => handleSelect(item)}
                      >
                        <TableCell>
                          <div
                            className={cn(
                              "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                              isSelected ? "border-primary bg-primary" : "border-muted-foreground/30",
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
                          </div>
                        </TableCell>
                        {columns.map((col) => (
                          <TableCell key={col.key}>
                            {col.render ? col.render(item) : String(item[col.key] ?? "")}
                          </TableCell>
                        ))}
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Mostrando {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, filteredData.length)} de{" "}
                {filteredData.length}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-transparent"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span>
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-transparent"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
