"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Admin } from "@/lib/types"
import { adminsColumns, adminsFormFields, adminsConfig } from "@/config/entities/admins.config"

export default function AdminsPage() {
  const crud = useCrud<Admin>({
    entityName: adminsConfig.title,
    api: api.admins,
    getItemId: adminsConfig.getRowId,
  })

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title={adminsConfig.title}
      description={adminsConfig.description}
      columns={adminsColumns}
      formFields={adminsFormFields}
      searchKey={adminsConfig.searchKey}
      getRowId={adminsConfig.getRowId}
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
