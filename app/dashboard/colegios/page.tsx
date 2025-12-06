"use client"

import { useState, useEffect, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Colegio } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Colegio>[] = [
  { key: "id_colegio", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

const formFields: FormField[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Colegio ABC" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Calle 100 #15-20" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "601-555-1000" },
]

export default function ColegiosPage() {
  const [data, setData] = useState<Colegio[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Colegio | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await api.colegios.getAll()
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

  const handleEdit = useCallback((item: Colegio) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Colegio) => {
      try {
        await api.colegios.delete(item.id_colegio)
        setData((prev) => prev.filter((d) => d.id_colegio !== item.id_colegio))
        toast({ title: "Colegio eliminado", description: `Se eliminó ${item.nombre}` })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      if (editingItem) {
        const updated = await api.colegios.update(editingItem.id_colegio, formValues as Colegio)
        setData((prev) => prev.map((d) => (d.id_colegio === editingItem.id_colegio ? updated : d)))
        toast({ title: "Colegio actualizado" })
      } else {
        const created = await api.colegios.create(formValues as Colegio)
        setData((prev) => [...prev, created])
        toast({ title: "Colegio creado" })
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
        title="Colegios"
        description="Gestiona los colegios registrados"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="nombre"
        getRowId={(item) => item.id_colegio}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Colegio"
        fields={formFields.map((f) => ({
          ...f,
          disabled: editingItem !== null && f.key === "id_colegio",
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
