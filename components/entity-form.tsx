"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { SearchTableSelect, type SearchColumn } from "@/components/search-table-select"

export interface FormField {
  key: string
  label: string
  type: "text" | "number" | "date" | "select" | "textarea" | "search-select"
  placeholder?: string
  required?: boolean
  options?: { value: string; label: string }[]
  disabled?: boolean
  searchSelectConfig?: {
    data: Record<string, unknown>[]
    columns: SearchColumn[]
    getRowId: (item: Record<string, unknown>) => string | number
    getDisplayValue: (item: Record<string, unknown>) => string
    title: string
    searchKey: string
  }
}

interface EntityFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  fields: FormField[]
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  onSubmit: () => void
  isEditing?: boolean
}

export function EntityForm({
  open,
  onOpenChange,
  title,
  description,
  fields,
  values,
  onChange,
  onSubmit,
  isEditing = false,
}: EntityFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Editar ${title}` : `Nuevo ${title}`}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>
                {field.label}
                {field.required && <span className="text-destructive ml-1">*</span>}
              </Label>
              {field.type === "search-select" && field.searchSelectConfig ? (
                <SearchTableSelect
                  data={field.searchSelectConfig.data}
                  columns={field.searchSelectConfig.columns}
                  value={values[field.key] as string | number | null}
                  onChange={(value) => onChange(field.key, value)}
                  getRowId={field.searchSelectConfig.getRowId}
                  getDisplayValue={field.searchSelectConfig.getDisplayValue}
                  title={field.searchSelectConfig.title}
                  searchKey={field.searchSelectConfig.searchKey as keyof Record<string, unknown>}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                />
              ) : field.type === "select" ? (
                <Select
                  value={String(values[field.key] ?? "")}
                  onValueChange={(value) => onChange(field.key, value)}
                  disabled={field.disabled}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={field.placeholder || "Seleccionar..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === "textarea" ? (
                <Textarea
                  id={field.key}
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                />
              ) : (
                <Input
                  id={field.key}
                  type={field.type}
                  value={String(values[field.key] ?? "")}
                  onChange={(e) =>
                    onChange(field.key, field.type === "number" ? Number(e.target.value) : e.target.value)
                  }
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                />
              )}
            </div>
          ))}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{isEditing ? "Guardar" : "Crear"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
