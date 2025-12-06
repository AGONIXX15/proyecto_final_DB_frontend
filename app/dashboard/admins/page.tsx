"use client"

import { useState, useEffect, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Admin } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const columns: Column<Admin>[] = [
  { key: "id", header: "ID" },
  { key: "username", header: "Usuario" },
  {
    key: "status",
    header: "Estado",
    render: () => <Badge className="bg-success/20 text-success border-success/30">Activo</Badge>,
  },
]

const formFields: FormField[] = [
  { key: "username", label: "Usuario", type: "text", required: true },
  { key: "password", label: "Contraseña", type: "text", required: true, placeholder: "••••••••" },
]

export default function AdminsPage() {
  const [data, setData] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Admin | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await api.admins.getAll()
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

  const handleEdit = useCallback((item: Admin) => {
    setEditingItem(item)
    setFormValues({ ...item, password: "" })
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Admin) => {
      try {
        await api.admins.delete(item.id!)
        setData((prev) => prev.filter((d) => d.id !== item.id))
        toast({ title: "Administrador eliminado" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      if (editingItem) {
        const updated = await api.admins.update(editingItem.id!, formValues as Admin)
        setData((prev) => prev.map((d) => (d.id === editingItem.id ? updated : d)))
        toast({ title: "Administrador actualizado" })
      } else {
        const created = await api.admins.create(formValues as Admin)
        setData((prev) => [...prev, created])
        toast({ title: "Administrador creado" })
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
        title="Administradores"
        description="Gestiona los usuarios administradores del sistema"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="username"
        getRowId={(item) => item.id || 0}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Administrador"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
