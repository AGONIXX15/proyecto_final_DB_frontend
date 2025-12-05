"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockProveedores } from "@/lib/mock-data"
import type { Proveedor } from "@/lib/api"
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
  const [data, setData] = useState<Proveedor[]>(mockProveedores)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Proveedor | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }

  const handleEdit = (item: Proveedor) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }

  const handleDelete = (item: Proveedor) => {
    setData(data.filter((d) => d.nit !== item.nit))
    toast({ title: "Proveedor eliminado" })
  }

  const handleSubmit = () => {
    if (editingItem) {
      setData(data.map((d) => (d.nit === editingItem.nit ? (formValues as Proveedor) : d)))
      toast({ title: "Proveedor actualizado" })
    } else {
      setData([...data, formValues as Proveedor])
      toast({ title: "Proveedor creado" })
    }
    setFormOpen(false)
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
