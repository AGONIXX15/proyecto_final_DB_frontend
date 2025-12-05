"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockUniformes, mockColegios } from "@/lib/mock-data"
import {getColegios} from "@/lib/api/dashboard"
import type { Uniforme } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const columns: Column<Uniforme>[] = [
  { key: "id_uniforme", header: "ID" },
  { key: "tipo_uniforme", header: "Tipo" },
  {
    key: "color",
    header: "Color",
    render: (item) => <Badge variant="outline">{item.color}</Badge>,
  },
  { key: "tipo_tela", header: "Tela" },
  {
    key: "id_colegio",
    header: "Colegio",
    render: (item) => mockColegios.find((c) => c.id_colegio === item.id_colegio)?.nombre || item.id_colegio,
  },
]

export default function UniformesPage() {
  const [data, setData] = useState<Uniforme[]>(mockUniformes)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Uniforme | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const formFields: FormField[] = [
    { key: "tipo_uniforme", label: "Tipo de Uniforme", type: "text", required: true },
    { key: "color", label: "Color", type: "text", required: true },
    { key: "tipo_tela", label: "Tipo de Tela", type: "text", required: true },
    { key: "bordado", label: "Bordado", type: "text" },
    { key: "estampado", label: "Estampado", type: "text" },
    { key: "detalles", label: "Detalles", type: "textarea" },
    {
      key: "id_colegio",
      label: "Colegio",
      type: "select",
      required: true,
      options: mockColegios.map((c) => ({ value: String(c.id_colegio), label: c.nombre })),
    },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ id_uniforme: Math.max(...data.map((d) => d.id_uniforme)) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Uniforme) => {
    setEditingItem(item)
    setFormValues({ ...item, id_colegio: String(item.id_colegio) })
    setFormOpen(true)
  }

  const handleDelete = (item: Uniforme) => {
    setData(data.filter((d) => d.id_uniforme !== item.id_uniforme))
    toast({ title: "Uniforme eliminado" })
  }

  const handleSubmit = () => {
    const newItem = { ...formValues, id_colegio: Number(formValues.id_colegio) } as Uniforme
    if (editingItem) {
      setData(data.map((d) => (d.id_uniforme === editingItem.id_uniforme ? newItem : d)))
      toast({ title: "Uniforme actualizado" })
    } else {
      setData([...data, newItem])
      toast({ title: "Uniforme creado" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Uniformes"
        description="Gestiona los uniformes por colegio"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="tipo_uniforme"
        getRowId={(item) => item.id_uniforme}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Uniforme"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
