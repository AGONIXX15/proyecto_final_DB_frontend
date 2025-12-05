"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockAdmins } from "@/lib/mock-data"
import type { Admin } from "@/lib/api"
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
  const [data, setData] = useState<Admin[]>(mockAdmins)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Admin | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }

  const handleEdit = (item: Admin) => {
    setEditingItem(item)
    setFormValues({ ...item, password: "" })
    setFormOpen(true)
  }

  const handleDelete = (item: Admin) => {
    setData(data.filter((d) => d.id !== item.id))
    toast({ title: "Administrador eliminado" })
  }

  const handleSubmit = () => {
    if (editingItem) {
      setData(data.map((d) => (d.id === editingItem.id ? ({ ...formValues, id: editingItem.id } as Admin) : d)))
      toast({ title: "Administrador actualizado" })
    } else {
      const newId = Math.max(...data.map((d) => d.id || 0)) + 1
      setData([...data, { ...formValues, id: newId } as Admin])
      toast({ title: "Administrador creado" })
    }
    setFormOpen(false)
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
