"use client"

import { useState, useEffect, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Cliente } from "@/lib/api"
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
  const [data, setData] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Cliente | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await api.clientes.getAll()
        setData(result)
      } catch (error) {
        toast({ title: "Error al cargar datos", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((item: Cliente) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Cliente) => {
      try {
        await api.clientes.delete(item.documento)
        setData((prev) => prev.filter((d) => d.documento !== item.documento))
        toast({ title: "Cliente eliminado", description: `Se eliminó el cliente ${item.nombre}` })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      if (editingItem) {
        const updated = await api.clientes.update(editingItem.documento, formValues as Cliente)
        setData((prev) => prev.map((d) => (d.documento === editingItem.documento ? updated : d)))
        toast({ title: "Cliente actualizado", description: "Los cambios han sido guardados" })
      } else {
        const created = await api.clientes.create(formValues as Cliente)
        setData((prev) => [...prev, created])
        toast({ title: "Cliente creado", description: "El cliente ha sido agregado exitosamente" })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [formValues, editingItem, toast])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Cargando...</div>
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
