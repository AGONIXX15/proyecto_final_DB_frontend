"use client"

import { useState, useEffect, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Proveedor } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Proveedor>[] = [
  { key: "nit", header: "NIT" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
  { key: "nombre_contacto", header: "Contacto" },
]

const formFields: FormField[] = [
  { key: "nit", label: "NIT", type: "number", required: true },
  { key: "nombre", label: "Nombre Empresa", type: "text", required: true },
  { key: "direccion", label: "Dirección", type: "text", required: true },
  { key: "telefono", label: "Teléfono", type: "text", required: true },
  { key: "nombre_contacto", label: "Nombre Contacto", type: "text", required: true },
]

export default function ProveedoresPage() {
  const [data, setData] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Proveedor | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await api.proveedores.getAll()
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

  const handleEdit = useCallback((item: Proveedor) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Proveedor) => {
      try {
        await api.proveedores.delete(item.nit)
        setData((prev) => prev.filter((d) => d.nit !== item.nit))
        toast({ title: "Proveedor eliminado" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      if (editingItem) {
        const updated = await api.proveedores.update(editingItem.nit, formValues as Proveedor)
        setData((prev) => prev.map((d) => (d.nit === editingItem.nit ? updated : d)))
        toast({ title: "Proveedor actualizado" })
      } else {
        const created = await api.proveedores.create(formValues as Proveedor)
        setData((prev) => [...prev, created])
        toast({ title: "Proveedor creado" })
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
        title="Proveedores"
        description="Gestiona los proveedores de materias primas"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="nombre"
        getRowId={(item) => item.nit}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Proveedor"
        fields={formFields.map((f) => ({
          ...f,
          disabled: editingItem !== null && f.key === "nit",
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
