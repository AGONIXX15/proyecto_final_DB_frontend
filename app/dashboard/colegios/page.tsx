"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Colegio } from "@/lib/types"
import { colegiosColumns, colegiosFormFields, colegiosConfig } from "@/config/entities/colegios.config"

export default function ColegiosPage() {
  const crud = useCrud<Colegio>({
    entityName: colegiosConfig.title,
    api: api.colegios,
    getItemId: colegiosConfig.getRowId,
    primaryKey: colegiosConfig.primaryKey,
  })

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title={colegiosConfig.title}
      description={colegiosConfig.description}
      columns={colegiosColumns}
      formFields={colegiosFormFields}
      searchKey={colegiosConfig.searchKey}
      getRowId={colegiosConfig.getRowId}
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
