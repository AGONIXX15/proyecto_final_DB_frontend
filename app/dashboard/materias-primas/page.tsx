"use client"

import { useMemo } from "react"
import { useCrudWithRelations } from "@/hooks/use-crud-with-relations"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { MateriaPrima, Proveedor } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import { Badge } from "@/components/ui/badge"

interface RelatedData {
  proveedores: Proveedor[]
}

export default function MateriasPrimasPage() {
  const crud = useCrudWithRelations<MateriaPrima, RelatedData>({
    entityName: "Materia Prima",
    api: api.materiasPrimas,
    getItemId: (item) => item.cod_materia,
    relations: [{ key: "proveedores", api: api.proveedores }],
    primaryKey: "cod_materia", // Agregar primaryKey para incluir cod_materia en updates
  })

  const proveedores = crud.relatedData.proveedores || []

  const columns: Column<MateriaPrima>[] = useMemo(
    () => [
      { key: "cod_materia", header: "Código" },
      {
        key: "tipo_materia",
        header: "Tipo",
        render: (item) => <Badge variant="secondary">{item.tipo_materia}</Badge>,
      },
      { key: "descripcion", header: "Descripción" },
      {
        key: "cantidad_existencia",
        header: "Existencia",
        render: (item) => `${item.cantidad_existencia} ${item.unidad_medida}`,
      },
      {
        key: "nit_proveedor",
        header: "Proveedor",
        render: (item) => proveedores.find((p) => p.nit === item.nit_proveedor)?.nombre || item.nit_proveedor,
      },
    ],
    [proveedores],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "tipo_materia", label: "Tipo de Materia", type: "text", required: true },
      { key: "descripcion", label: "Descripción", type: "textarea", required: true },
      { key: "cantidad_existencia", label: "Cantidad en Existencia", type: "number", required: true },
      {
        key: "unidad_medida",
        label: "Unidad de Medida",
        type: "text",
        required: true,
        placeholder: "metros, unidades, carretes...",
      },
      {
        key: "nit_proveedor",
        label: "Proveedor",
        type: "search-select",
        required: true,
        placeholder: "Buscar proveedor...",
        searchSelectConfig: {
          data: proveedores as unknown as Record<string, unknown>[],
          columns: [
            { key: "nit", header: "NIT" },
            { key: "nombre", header: "Nombre" },
            { key: "nombre_contacto", header: "Contacto" },
            { key: "telefono", header: "Teléfono" },
          ],
          getRowId: (item) => item.nit as number,
          getDisplayValue: (item) => item.nombre as string,
          title: "Proveedor",
          searchKey: "nombre",
        },
      },
    ],
    [proveedores],
  )

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title="Materias Primas"
      description="Gestiona el inventario de materias primas"
      columns={columns}
      formFields={formFields}
      searchKey="tipo_materia"
      getRowId={(item) => item.cod_materia}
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
