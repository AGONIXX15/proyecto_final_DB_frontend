"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockColegios } from "@/lib/mock-data"
import type { Colegio } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Colegio>[] = [
  { key: "id_colegio", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

const formFields: FormField[] = [
  { key: "id_colegio", label: "ID Colegio", type: "number", required: true },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Colegio ABC" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Calle 100 #15-20" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "601-555-1000" },
]

export default function ColegiosPage() {
  const [data, setData] = useState<Colegio[]>(mockColegios)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Colegio | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ id_colegio: Math.max(...data.map((d) => d.id_colegio)) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Colegio) => {
    setEditingItem(item)
    setFormValues(item)
    setFormOpen(true)
  }

  const handleDelete = (item: Colegio) => {
    setData(data.filter((d) => d.id_colegio !== item.id_colegio))
    toast({ title: "Colegio eliminado", description: `Se eliminó ${item.nombre}` })
  }

  const handleSubmit = () => {
    if (editingItem) {
      setData(data.map((d) => (d.id_colegio === editingItem.id_colegio ? (formValues as Colegio) : d)))
      toast({ title: "Colegio actualizado" })
    } else {
      setData([...data, formValues as Colegio])
      toast({ title: "Colegio creado" })
    }
    setFormOpen(false)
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
