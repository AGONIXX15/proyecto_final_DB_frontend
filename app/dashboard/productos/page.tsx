"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Producto } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/entity-form"
import { Badge } from "@/components/ui/badge"

const columns: Column<Producto>[] = [
  { key: "id_producto", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "descripcion", header: "Descripción" },
  {
    key: "precio",
    header: "Precio",
    render: (item) => `$${Number(item.precio ?? 0).toLocaleString("es-CO")}`,
  },
  { key: "categoria", header: "Categoría" },
  {
    key: "sexo",
    header: "Sexo",
    render: (item) => (
      <Badge variant={item.sexo === "M" ? "default" : "secondary"}>
        {item.sexo === "M" ? "Masculino" : "Femenino"}
      </Badge>
    ),
  },
]

const formFields: FormField[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true },
  { key: "descripcion", label: "Descripción", type: "textarea", required: true },
  { key: "precio", label: "Precio", type: "currency", required: true },
  {
    key: "categoria",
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
    key: "sexo",
    label: "Sexo",
    type: "select",
    required: true,
    options: [
      { value: "M", label: "Masculino" },
      { value: "F", label: "Femenino" },
    ],
  },
]

const getRowId = (item: Producto) => item.id_producto

export default function ProductosPage() {
  const crud = useCrud<Producto>({
    entityName: "Producto",
    api: api.productos,
    getItemId: getRowId,
  })

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title="Productos"
      description="Gestiona los productos disponibles"
      columns={columns}
      formFields={formFields}
      searchKey="nombre"
      getRowId={getRowId}
      formOpen={crud.formOpen}
      setFormOpen={crud.setFormOpen}
      editingItem={crud.editingItem}
      formValues={crud.formValues}
      onLoad={crud.loadData}
      onAdd={crud.handleAdd}
      onEdit={crud.handleEdit}
      onDelete={crud.handleDelete}
      onSubmit={crud.handleSubmit}
      onFormChange={crud.updateFormValue}
    />
  )
}
