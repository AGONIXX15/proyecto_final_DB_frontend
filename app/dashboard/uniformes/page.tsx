"use client"

import { useMemo } from "react"
import { useCrudWithRelations } from "@/hooks/use-crud-with-relations"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Uniforme, Colegio } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import { Badge } from "@/components/ui/badge"

interface RelatedData {
  colegios: Colegio[]
}

export default function UniformesPage() {
  const crud = useCrudWithRelations<Uniforme, RelatedData>({
    entityName: "Uniforme",
    api: api.uniformes,
    getItemId: (item) => item.id_uniforme,
    relations: [{ key: "colegios", api: api.colegios }],
    primaryKey: "id_uniforme",
  })

  const colegios = crud.relatedData.colegios || []

  const columns: Column<Uniforme>[] = useMemo(
    () => [
      { key: "id_uniforme", header: "ID" },
      { key: "tipo_uniforme", header: "Tipo" },
      {
        key: "color",
        header: "Color",
        render: (item) => <Badge variant="outline">{item.color}</Badge>,
      },
      { key: "tipo_tela", header: "Tela" },
      {
        key: "id_colegio",
        header: "Colegio",
        render: (item) => colegios.find((c) => c.id_colegio === item.id_colegio)?.nombre || item.id_colegio,
      },
    ],
    [colegios],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "tipo_uniforme", label: "Tipo de Uniforme", type: "text", required: true },
      { key: "color", label: "Color", type: "text", required: true },
      { key: "tipo_tela", label: "Tipo de Tela", type: "text", required: true },
      { key: "bordado", label: "Bordado", type: "text", required: true },
      { key: "estampado", label: "Estampado", type: "text", required: true },
      { key: "detalles", label: "Detalles", type: "textarea", required: true },
      {
        key: "id_colegio",
        label: "Colegio",
        type: "search-select",
        required: true,
        placeholder: "Buscar colegio...",
        searchSelectConfig: {
          data: colegios as unknown as Record<string, unknown>[],
          columns: [
            { key: "id_colegio", header: "ID" },
            { key: "nombre", header: "Nombre" },
            { key: "direccion", header: "Dirección" },
            { key: "telefono", header: "Teléfono" },
          ],
          getRowId: (item) => item.id_colegio as number,
          getDisplayValue: (item) => item.nombre as string,
          title: "Colegio",
          searchKey: "nombre",
        },
      },
    ],
    [colegios],
  )

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title="Uniformes"
      description="Gestiona los uniformes por colegio"
      columns={columns}
      formFields={formFields}
      searchKey="tipo_uniforme"
      getRowId={(item) => item.id_uniforme}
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
