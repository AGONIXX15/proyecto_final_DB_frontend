"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Producto } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/entity-form"
import { Badge } from "@/components/ui/badge"

const columns: Column<Producto>[] = [
  { key: "cod_producto", header: "Código" },
  { key: "nombre", header: "Nombre" },
  { key: "descripcion", header: "Descripción" },
  { key: "categoria", header: "Categoría" },
  { key: "talla", header: "Talla" },
  {
    key: "sexo",
    header: "Sexo",
    render: (item) =>
      item.sexo ? (
        <Badge variant={item.sexo === "M" ? "default" : "secondary"}>
          {item.sexo === "M" ? "Masculino" : "Femenino"}
        </Badge>
      ) : (
        "-"
      ),
  },
  {
    key: "precio",
    header: "Precio",
    render: (item) => `$${Number(item.precio ?? 0).toLocaleString("es-CO")}`,
  },
  { key: "cantidad_existencia", header: "Stock" },
  {
    key: "estado",
    header: "Estado",
    render: (item) =>
      item.estado ? <Badge variant={item.estado === "activo" ? "default" : "secondary"}>{item.estado}</Badge> : "-",
  },
]

const formFields: FormField[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true },
  { key: "descripcion", label: "Descripción", type: "textarea", required: false },
  {
    key: "categoria",
    label: "Categoría",
    type: "select",
    required: false,
    options: [
      { value: "Accesorios", label: "Accesorios" },
      { value: "Calzado", label: "Calzado" },
      { value: "Deportivo", label: "Deportivo" },
      { value: "Escolar", label: "Escolar" },
      { value: "Otros", label: "Otros" },
    ],
  },
  { key: "talla", label: "Talla", type: "text", required: false },
  {
    key: "sexo",
    label: "Sexo",
    type: "select",
    required: false,
    options: [
      { value: "", label: "Sin especificar" },
      { value: "M", label: "Masculino" },
      { value: "F", label: "Femenino" },
    ],
  },
  { key: "precio", label: "Precio", type: "currency", required: true },
  { key: "cantidad_existencia", label: "Cantidad en Stock", type: "number", required: false },
  {
    key: "estado",
    label: "Estado",
    type: "select",
    required: false,
    options: [
      { value: "activo", label: "Activo" },
      { value: "inactivo", label: "Inactivo" },
    ],
  },
]

const getRowId = (item: Producto) => item.cod_producto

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
