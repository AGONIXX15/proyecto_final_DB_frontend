"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pencil, Trash2, Plus, Search } from "lucide-react"
import { DeleteConfirmDialog } from "@/components/crud/delete-confirm-dialog"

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
  searchKey?: string
  getRowId: (item: T, index?: number) => string | number
}

export function DataTable<T>({
  data,
  columns,
  title,
  description,
  onAdd,
  onEdit,
  onDelete,
  searchKey,
  getRowId,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("")
  const [deleteItem, setDeleteItem] = useState<T | null>(null)

  const stableKeysRef = useRef<Map<T, string>>(new Map())

  const safeData = data ?? []

  const filteredData = searchKey
    ? safeData.filter((item) => {
        const value = item[searchKey as keyof T]
        return String(value).toLowerCase().includes(searchTerm.toLowerCase())
      })
    : safeData

  const handleDeleteConfirm = () => {
    if (deleteItem && onDelete) {
      onDelete(deleteItem)
      setDeleteItem(null)
    }
  }

  const getStableKey = (item: T, index: number): string => {
    const rowId = getRowId(item, index)

    // Si tiene un ID válido (no undefined, null, "", 0, -1), usarlo
    if (rowId !== undefined && rowId !== null && rowId !== "" && rowId !== 0 && rowId !== -1) {
      return String(rowId)
    }

    // Para items sin ID válido, usar una key estable del Map
    if (!stableKeysRef.current.has(item)) {
      stableKeysRef.current.set(item, `temp-${index}-${Date.now()}`)
    }
    return stableKeysRef.current.get(item)!
  }

  return (
    <div className="space-y-4">
      <DataTableHeader title={title} description={description} onAdd={onAdd} />

      {searchKey && <DataTableSearch value={searchTerm} onChange={setSearchTerm} />}

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={String(column.key)}>{column.header}</TableHead>
              ))}
              {(onEdit || onDelete) && <TableHead className="w-[100px]">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <DataTableEmptyRow colSpan={columns.length + (onEdit || onDelete ? 1 : 0)} />
            ) : (
              filteredData.map((item, index) => (
                <TableRow key={getStableKey(item, index)}>
                  {columns.map((column) => (
                    <TableCell key={String(column.key)}>
                      {column.render ? column.render(item) : String(item[column.key as keyof T] ?? "")}
                    </TableCell>
                  ))}
                  {(onEdit || onDelete) && (
                    <TableCell>
                      <DataTableActions
                        onEdit={onEdit ? () => onEdit(item) : undefined}
                        onDelete={onDelete ? () => setDeleteItem(item) : undefined}
                      />
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DeleteConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

// Sub-components
function DataTableHeader({
  title,
  description,
  onAdd,
}: {
  title: string
  description?: string
  onAdd?: () => void
}) {
  return (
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
  )
}

function DataTableSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input placeholder="Buscar..." value={value} onChange={(e) => onChange(e.target.value)} className="pl-10" />
    </div>
  )
}

function DataTableEmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="h-24 text-center text-muted-foreground">
        No se encontraron registros
      </TableCell>
    </TableRow>
  )
}

function DataTableActions({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  return (
    <div className="flex items-center gap-2">
      {onEdit && (
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
        </Button>
      )}
      {onDelete && (
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      )}
    </div>
  )
}
