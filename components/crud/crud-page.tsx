"use client"
import { useEffect } from "react"
import { DataTable, type Column } from "@/components/crud/data-table"
import { EntityForm, type FormField } from "@/components/crud/entity-form"
import { LoadingState } from "@/components/crud/loading-state"

interface CrudPageProps<T> {
  // Data
  data: T[]
  loading: boolean
  // Config
  title: string
  description: string
  columns: Column<T>[]
  formFields: FormField[]
  searchKey: keyof T
  getRowId: (item: T) => string | number
  // Form state
  formOpen: boolean
  setFormOpen: (open: boolean) => void
  editingItem: T | null
  formValues: Record<string, unknown>
  // Handlers
  onLoad: () => void
  onAdd: () => void
  onEdit: (item: T) => void
  onDelete: (item: T) => void
  onSubmit: () => void
  onFormChange: (key: string, value: unknown) => void
  // Optional
  disabledFieldsOnEdit?: string[]
}

export function CrudPage<T>({
  data,
  loading,
  title,
  description,
  columns,
  formFields,
  searchKey,
  getRowId,
  formOpen,
  setFormOpen,
  editingItem,
  formValues,
  onLoad,
  onAdd,
  onEdit,
  onDelete,
  onSubmit,
  onFormChange,
  disabledFieldsOnEdit = [],
}: CrudPageProps<T>) {
  useEffect(() => {
    onLoad()
  }, [onLoad])

  if (loading) {
    return <LoadingState />
  }

  const processedFields = formFields.map((f) => ({
    ...f,
    disabled: editingItem !== null && disabledFieldsOnEdit.includes(f.key),
  }))

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title={title}
        description={description}
        onAdd={onAdd}
        onEdit={onEdit}
        onDelete={onDelete}
        searchKey={searchKey as string}
        getRowId={getRowId}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title={title}
        fields={processedFields}
        values={formValues}
        onChange={onFormChange}
        onSubmit={onSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
