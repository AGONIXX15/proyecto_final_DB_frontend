import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import type { Proveedor } from "@/lib/types"

export const proveedoresColumns: Column<Proveedor>[] = [
  { key: "nit", header: "NIT" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
  { key: "nombre_contacto", header: "Contacto" },
]

export const proveedoresFormFields: FormField[] = [
  { key: "nit", label: "NIT", type: "number", required: true, placeholder: "900123456" },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Textiles S.A." },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Zona Industrial #50" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "601-555-7777" },
  { key: "nombre_contacto", label: "Nombre de Contacto", type: "text", required: true, placeholder: "Carlos López" },
]

export const proveedoresConfig = {
  title: "Proveedores",
  description: "Gestiona la información de los proveedores",
  searchKey: "nombre" as keyof Proveedor,
  getRowId: (item: Proveedor) => item.nit,
  disabledFieldsOnEdit: ["nit"],
  primaryKey: "nit",
}
