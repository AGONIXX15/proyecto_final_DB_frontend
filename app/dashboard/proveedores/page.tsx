"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Proveedor } from "@/lib/types"
import { proveedoresColumns, proveedoresFormFields, proveedoresConfig } from "@/config/entities/proveedores.config"

export default function ProveedoresPage() {
  const crud = useCrud<Proveedor>({
    entityName: proveedoresConfig.title,
    api: api.proveedores,
    getItemId: proveedoresConfig.getRowId,
    primaryKey: proveedoresConfig.primaryKey,
  })

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title={proveedoresConfig.title}
      description={proveedoresConfig.description}
      columns={proveedoresColumns}
      formFields={proveedoresFormFields}
      searchKey={proveedoresConfig.searchKey}
      getRowId={proveedoresConfig.getRowId}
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
      disabledFieldsOnEdit={proveedoresConfig.disabledFieldsOnEdit}
    />
  )
}
