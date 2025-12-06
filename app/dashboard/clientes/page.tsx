"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockClientes } from "@/lib/mock-data"
import type { Cliente } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Cliente>[] = [
  { key: "documento", header: "Documento" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

const formFields: FormField[] = [
  { key: "documento", label: "Documento", type: "number", required: true, placeholder: "12345678" },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Juan Pérez" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Calle 123 #45-67" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "310-555-1234" },
]

export default function ClientesPage() {
  const [data, setData] = useState<Cliente[]>(mockClientes)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Cliente | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }

  const handleEdit = (item: Cliente) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }

  const handleDelete = (item: Cliente) => {
    setData(data.filter((d) => d.documento !== item.documento))
    toast({ title: "Cliente eliminado", description: `Se eliminó el cliente ${item.nombre}` })
  }

  const handleSubmit = () => {
    if (editingItem) {
      setData(data.map((d) => (d.documento === editingItem.documento ? (formValues as Cliente) : d)))
      toast({ title: "Cliente actualizado", description: "Los cambios han sido guardados" })
    } else {
      setData([...data, formValues as Cliente])
      toast({ title: "Cliente creado", description: "El cliente ha sido agregado exitosamente" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Clientes"
        description="Gestiona la información de los clientes"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="nombre"
        getRowId={(item) => item.documento}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Cliente"
        fields={formFields.map((f) => ({
          ...f,
          disabled: editingItem !== null && f.key === "documento",
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
