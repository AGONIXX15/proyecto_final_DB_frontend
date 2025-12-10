"use client"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SearchTableSelect, type SearchColumn } from "@/components/crud/search-table-select"

export interface FormField {
  key: string
  label: string
  type: "text" | "number" | "date" | "select" | "textarea" | "search-select" | "currency"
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
      ) : field.type === "currency" ? (
        <Input
          id={field.key}
          type="text"
          inputMode="decimal"
          value={value === 0 || value === "" ? "" : String(value ?? "")}
          onChange={(e) => {
            const val = e.target.value
            // Permitir vacío, números y un punto decimal
            if (val === "" || /^\d*\.?\d*$/.test(val)) {
              onChange(val === "" ? "" : val)
            }
          }}
          onBlur={(e) => {
            // Al perder el foco, convertir a número
            const val = e.target.value
            if (val !== "") {
              onChange(Number.parseFloat(val) || 0)
            }
          }}
          placeholder={field.placeholder || "0.00"}
          required={field.required}
          disabled={field.disabled}
        />
      ) : (
        <Input
          id={field.key}
          type={field.type}
          value={field.type === "number" ? (value === 0 ? "" : String(value ?? "")) : String(value ?? "")}
          onChange={(e) => {
            if (field.type === "number") {
              const val = e.target.value
              onChange(val === "" ? 0 : Number(val))
            } else {
              onChange(e.target.value)
            }
          }}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
        />
      )}
    </div>
  )
}
