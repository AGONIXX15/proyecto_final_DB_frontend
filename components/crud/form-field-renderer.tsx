"use client"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SearchTableSelect, type SearchColumn } from "@/components/crud/search-table-select"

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

interface FormFieldRendererProps {
  field: FormField
  value: unknown
  onChange: (value: unknown) => void
}

export function FormFieldRenderer({ field, value, onChange }: FormFieldRendererProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={field.key}>
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {field.type === "search-select" && field.searchSelectConfig ? (
        <SearchTableSelect
          data={field.searchSelectConfig.data}
          columns={field.searchSelectConfig.columns}
          value={value as string | number | null}
          onChange={onChange}
          getRowId={field.searchSelectConfig.getRowId}
          getDisplayValue={field.searchSelectConfig.getDisplayValue}
          title={field.searchSelectConfig.title}
          searchKey={field.searchSelectConfig.searchKey}
          placeholder={field.placeholder}
          disabled={field.disabled}
        />
      ) : field.type === "select" ? (
        <Select value={String(value ?? "")} onValueChange={onChange} disabled={field.disabled}>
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
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
        />
      ) : (
        <Input
          id={field.key}
          type={field.type}
          value={String(value ?? "")}
          onChange={(e) => onChange(field.type === "number" ? Number(e.target.value) : e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
        />
      )}
    </div>
  )
}
