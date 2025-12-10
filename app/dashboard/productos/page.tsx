"use client"

import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Producto } from "@/lib/types"
import type { ColumnConfig, FieldConfig } from "@/components/crud/types"
import { Badge } from "@/components/ui/badge"

const columns: ColumnConfig[] = [
  { key: "id_producto", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "descripcion", header: "Descripción" },
  { key: "precio", header: "Precio", render: (value) => `$${Number(value).toLocaleString("es-CO")}` },
  { key: "categoria", header: "Categoría" },
  {
    key: "sexo",
    header: "Sexo",
    render: (value) => (
      <Badge variant={value === "M" ? "default" : "secondary"}>{value === "M" ? "Masculino" : "Femenino"}</Badge>
    ),
  },
]

const formFields: FieldConfig[] = [
  { name: "nombre", label: "Nombre", type: "text", required: true },
  { name: "descripcion", label: "Descripción", type: "textarea", required: true },
  { name: "precio", label: "Precio", type: "currency", required: true },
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
  {
    name: "sexo",
    label: "Sexo",
    type: "select",
    required: true,
    options: [
      { value: "M", label: "Masculino" },
      { value: "F", label: "Femenino" },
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
