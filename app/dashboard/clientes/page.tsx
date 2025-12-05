"use client"

import { useState, useEffect } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { getClientes, updateCliente, deleteCliente, createCliente } from "@/lib/api/clientes"
import type { Cliente, errorGo } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Cliente>[] = [
  { key: "documento", header: "Documento" },
  { key: "nombre", header: "Nombre Completo" },
  { key: "telefono", header: "Teléfono" },
]

const formFields: FormField[] = [
  { key: "documento", label: "Documento", type: "number", placeholder: "12345678" },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Juan Pérez" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "310-555-1234" },
]

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Cliente | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getClientes()
        setClientes(data)
      } catch (error: any) {
        toast({ title: "Error", description: "No se pudieron cargar los clientes" })
      }
    }
    fetchData()
  }, [])

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }

  const handleEdit = (item: Cliente) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }


const handleDelete = async (item: Cliente) => {
    try {
      await deleteCliente(item.documento)
      setClientes(clientes.filter((c) => c.documento !== item.documento))
      toast({ title: "Cliente eliminado", description: `Se eliminó el cliente ${item.nombre}` })
    } catch (error: any) {
      toast({ title: "Error", description: error.error || "Error al eliminar cliente" })
    }
  }

  const handleSubmit = async () => {
    try {
      if (editingItem) {
        const updated = await updateCliente(formValues as unknown as Cliente)
        setClientes(clientes.map((c) => (c.documento === updated.documento ? updated : c)))
        toast({ title: "Cliente actualizado", description: "Los cambios han sido guardados" })
      } else {
        const created = await createCliente(formValues as unknown as Cliente)
        setClientes([...clientes, created])
        toast({ title: "Cliente creado", description: "El cliente ha sido agregado exitosamente" })
      }
      setFormOpen(false)
    } catch (error: any) {
      toast({ title: "Error", description: error.error || "Error al guardar cliente" })
    }
  }

  return (
    <>
      <DataTable
        data={clientes}
        columns={columns}
        title="Clientes"
        description="Gestiona la información de los clientes"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        getRowId={(item) => item.documento}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Cliente"
        fields={formFields.map((f) => ({
          ...f,
          required: editingItem === null,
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

