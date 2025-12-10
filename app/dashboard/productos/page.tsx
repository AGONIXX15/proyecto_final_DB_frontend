"use client"

import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Producto } from "@/lib/types"
import type { ColumnConfig, FieldConfig } from "@/components/crud/types"

const columns: ColumnConfig[] = [
  { key: "id_producto", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "descripcion", header: "Descripción" },
  { key: "precio", header: "Precio", render: (value) => `$${Number(value).toLocaleString()}` },
  { key: "categoria", header: "Categoría" },
]

const formFields: FieldConfig[] = [
  { name: "nombre", label: "Nombre", type: "text", required: true },
  { name: "descripcion", label: "Descripción", type: "textarea", required: true },
  { name: "precio", label: "Precio", type: "number", required: true },
  {
    name: "categoria",
    label: "Categoría",
    type: "select",
    required: true,
    options: [
      { value: "Accesorios", label: "Accesorios" },
      { value: "Calzado", label: "Calzado" },
      { value: "Deportivo", label: "Deportivo" },
      { value: "Escolar", label: "Escolar" },
      { value: "Otros", label: "Otros" },
    ],
  },
]

export default function ProductosPage() {
  return (
    <CrudPage<Producto>
      title="Productos"
      entityName="Producto"
      columns={columns}
      formFields={formFields}
      api={api.productos}
      getRowId={(item) => item.id_producto}
    />
  )
}
