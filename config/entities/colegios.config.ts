import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import type { Colegio } from "@/lib/types"

export const colegiosColumns: Column<Colegio>[] = [
  { key: "id_colegio", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

export const colegiosFormFields: FormField[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Colegio San José" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Av. Principal #100" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "601-555-9999" },
]

export const colegiosConfig = {
  title: "Colegios",
  description: "Gestiona la información de los colegios",
  searchKey: "nombre" as keyof Colegio,
  getRowId: (item: Colegio) => item.id_colegio,
  primaryKey: "id_colegio",
}
