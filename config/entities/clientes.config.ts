import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import type { Cliente } from "@/lib/types"

export const clientesColumns: Column<Cliente>[] = [
  { key: "documento", header: "Documento" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

export const clientesFormFields: FormField[] = [
  { key: "documento", label: "Documento", type: "number", required: true, placeholder: "12345678" },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Juan Pérez" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Calle 123 #45-67" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "310-555-1234" },
]

export const clientesConfig = {
  title: "Clientes",
  description: "Gestiona la información de los clientes",
  searchKey: "nombre" as keyof Cliente,
  getRowId: (item: Cliente) => item.documento,
  disabledFieldsOnEdit: ["documento"],
}
