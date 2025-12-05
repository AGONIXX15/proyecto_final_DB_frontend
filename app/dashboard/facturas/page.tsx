"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockFacturas, mockPedidos } from "@/lib/mock-data"
import type { Factura } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const columns: Column<Factura>[] = [
  { key: "num_factura", header: "# Factura" },
  { key: "fecha", header: "Fecha" },
  {
    key: "total",
    header: "Total",
    render: (item) => <span className="font-medium text-success">${item.total.toLocaleString()}</span>,
  },
  { key: "num_pedido", header: "# Pedido" },
]

export default function FacturasPage() {
  const [data, setData] = useState<Factura[]>(mockFacturas)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Factura | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const formFields: FormField[] = [
    { key: "fecha", label: "Fecha", type: "date", required: true },
    { key: "total", label: "Total", type: "number", required: true },
    {
      key: "num_pedido",
      label: "Pedido",
      type: "select",
      required: true,
      options: mockPedidos.map((p) => ({ value: String(p.num_pedido), label: `Pedido #${p.num_pedido}` })),
    },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ num_factura: Math.max(...data.map((d) => d.num_factura), 5000) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Factura) => {
    setEditingItem(item)
    setFormValues({ ...item, num_pedido: String(item.num_pedido) })
    setFormOpen(true)
  }

  const handleDelete = (item: Factura) => {
    setData(data.filter((d) => d.num_factura !== item.num_factura))
    toast({ title: "Factura eliminada" })
  }

  const handleSubmit = () => {
    const newItem = { ...formValues, num_pedido: Number(formValues.num_pedido) } as Factura
    if (editingItem) {
      setData(data.map((d) => (d.num_factura === editingItem.num_factura ? newItem : d)))
      toast({ title: "Factura actualizada" })
    } else {
      setData([...data, newItem])
      toast({ title: "Factura creada" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Facturas"
        description="Gestiona las facturas generadas"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        getRowId={(item) => item.num_factura}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Factura"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
