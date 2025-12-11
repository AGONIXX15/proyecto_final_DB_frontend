"use client"

import { useCrud } from "@/hooks/use-crud"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Cliente } from "@/lib/types"
import { clientesColumns, clientesFormFields, clientesConfig } from "@/config/entities/clientes.config"

export default function ClientesPage() {
  const crud = useCrud<Cliente>({
    entityName: clientesConfig.title,
    api: api.clientes,
    getItemId: clientesConfig.getRowId,
    primaryKey: clientesConfig.primaryKey,
  })

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title={clientesConfig.title}
      description={clientesConfig.description}
      columns={clientesColumns}
      formFields={clientesFormFields}
      searchKey={clientesConfig.searchKey}
      getRowId={clientesConfig.getRowId}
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
      disabledFieldsOnEdit={clientesConfig.disabledFieldsOnEdit}
    />
  )
}
