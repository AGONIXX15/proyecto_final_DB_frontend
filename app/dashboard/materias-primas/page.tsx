"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockMateriasPrimas, mockProveedores } from "@/lib/mock-data"
import type { MateriaPrima } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const columns: Column<MateriaPrima>[] = [
  { key: "cod_materia", header: "Código" },
  {
    key: "tipo_materia",
    header: "Tipo",
    render: (item) => <Badge variant="secondary">{item.tipo_materia}</Badge>,
  },
  { key: "descripcion", header: "Descripción" },
  {
    key: "cantidad_existencia",
    header: "Existencia",
    render: (item) => `${item.cantidad_existencia} ${item.unidad_medida}`,
  },
  {
    key: "nit_proveedor",
    header: "Proveedor",
    render: (item) => mockProveedores.find((p) => p.nit === item.nit_proveedor)?.nombre || item.nit_proveedor,
  },
]

export default function MateriasPrimasPage() {
  const [data, setData] = useState<MateriaPrima[]>(mockMateriasPrimas)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MateriaPrima | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const formFields: FormField[] = [
    { key: "tipo_materia", label: "Tipo de Materia", type: "text", required: true },
    { key: "descripcion", label: "Descripción", type: "textarea", required: true },
    { key: "cantidad_existencia", label: "Cantidad en Existencia", type: "number", required: true },
    {
      key: "unidad_medida",
      label: "Unidad de Medida",
      type: "text",
      required: true,
      placeholder: "metros, unidades, carretes...",
    },
    {
      key: "nit_proveedor",
      label: "Proveedor",
      type: "search-select",
      required: true,
      placeholder: "Buscar proveedor...",
      searchSelectConfig: {
        data: mockProveedores,
        columns: [
          { key: "nit", header: "NIT" },
          { key: "nombre", header: "Nombre" },
          { key: "nombre_contacto", header: "Contacto" },
          { key: "telefono", header: "Teléfono" },
        ],
        getRowId: (item) => item.nit as number,
        getDisplayValue: (item) => item.nombre as string,
        title: "Proveedor",
        searchKey: "nombre",
      },
    },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ cod_materia: Math.max(...data.map((d) => d.cod_materia)) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: MateriaPrima) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }

  const handleDelete = (item: MateriaPrima) => {
    setData(data.filter((d) => d.cod_materia !== item.cod_materia))
    toast({ title: "Materia prima eliminada" })
  }

  const handleSubmit = () => {
    const newItem = formValues as MateriaPrima
    if (editingItem) {
      setData(data.map((d) => (d.cod_materia === editingItem.cod_materia ? newItem : d)))
      toast({ title: "Materia prima actualizada" })
    } else {
      setData([...data, newItem])
      toast({ title: "Materia prima creada" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Materias Primas"
        description="Gestiona el inventario de materias primas"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="tipo_materia"
        getRowId={(item) => item.cod_materia}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Materia Prima"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
