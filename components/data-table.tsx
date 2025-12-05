"use client"

import type React from "react"
import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Pencil, Trash2, Plus, Search } from "lucide-react"

export interface Column<T> {
  key: keyof T | string
  header: string
  render?: (item: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  title: string
  description?: string
  onAdd?: () => void
  onEdit?: (item: T) => void
  onDelete?: (item: T) => void
  getRowId: (item: T) => string | number
}

export function DataTable<T>({
  data,
  columns,
  title,
  description,
  onAdd,
  onEdit,
  onDelete,
  getRowId,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("")
  const [searchColumn, setSearchColumn] = useState<keyof T | "">("") // columna para filtrar
  const [sortColumn, setSortColumn] = useState<keyof T | "">("") // columna para ordenar
  const [sortAsc, setSortAsc] = useState(true)
  const [deleteItem, setDeleteItem] = useState<T | null>(null)

  // Filtrado por columna o global
  const filteredData = data.filter((item) => {
    if (!searchTerm) return true
    if (searchColumn) {
      const value = item[searchColumn]
      return String(value ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    }
    // búsqueda global: revisa todas las columnas
    return columns.some((col) => {
      const value = item[col.key as keyof T]
      return String(value ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    })
  })

  // Ordenamiento
  const sortedData = sortColumn
    ? [...filteredData].sort((a, b) => {
      const valA = a[sortColumn]
      const valB = b[sortColumn]
      if (typeof valA === "string" && typeof valB === "string")
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA)
      if (typeof valA === "number" && typeof valB === "number")
        return sortAsc ? valA - valB : valB - valA
      return 0
    })
    : filteredData

  const handleDeleteConfirm = () => {
    if (deleteItem && onDelete) {
      onDelete(deleteItem)
      setDeleteItem(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {onAdd && (
          <Button onClick={onAdd} className="shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Agregar
          </Button>
        )}
      </div>

      {/* Filtro */}
      <div className="flex gap-2 max-w-sm">
        <div className="relative flex-1">
          <select
            value={searchColumn}
            onChange={(e) => {
              const value = e.target.value
              if (columns.some(col => String(col.key) === value)) {
                setSearchColumn(value as keyof T)
              } else {
                setSearchColumn("")
              }
            }}
            className="border border-black rounded-md px-3 py-2
             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
             transition"
          >
            <option value="" className="bg-gray-800 text-gray-100">Todas</option>
            {columns.map((col) => (
              <option
                key={String(col.key)}
                value={String(col.key)}
                className="bg-gray-800 text-gray-100"
              >
                {col.header}
              </option>
            ))}
          </select>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={String(column.key)}
                  className="cursor-pointer select-none"
                  onClick={() => {
                    if (sortColumn === column.key) setSortAsc(!sortAsc)
                    else {
                      setSortColumn(column.key)
                      setSortAsc(true)
                    }
                  }}
                >
                  {column.header} {sortColumn === column.key ? (sortAsc ? "↑" : "↓") : ""}
                </TableHead>
              ))}
              {(onEdit || onDelete) && <TableHead className="w-[100px]">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className="select-text">
            {sortedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                  className="h-24 text-center text-muted-foreground"
                >
                  No se encontraron registros
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((item) => (
                <TableRow key={getRowId(item)}>
                  {columns.map((column) => (
                    <TableCell key={String(column.key)}>
                      {column.render ? column.render(item) : String(item[column.key as keyof T] ?? "")}
                    </TableCell>
                  ))}
                  {(onEdit || onDelete) && (
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {onEdit && (
                          <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {onDelete && (
                          <Button variant="ghost" size="icon" onClick={() => setDeleteItem(item)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal de eliminación */}
      <Dialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteItem(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
