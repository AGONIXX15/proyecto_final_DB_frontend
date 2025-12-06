"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockFacturas, mockPedidos, mockClientes } from "@/lib/mock-data"
import type { Factura } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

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
      type: "search-select",
      required: true,
      placeholder: "Buscar pedido...",
      searchSelectConfig: {
        data: mockPedidos.map((p) => ({
          ...p,
          cliente_nombre: mockClientes.find((c) => c.documento === p.doc_cliente)?.nombre || "N/A",
        })),
        columns: [
          { key: "num_pedido", header: "# Pedido" },
          { key: "cliente_nombre", header: "Cliente" },
          { key: "fecha_entrega", header: "Fecha Entrega" },
          {
            key: "estado",
            header: "Estado",
            render: (item) => <Badge variant="outline">{item.estado as string}</Badge>,
          },
        ],
        getRowId: (item) => item.num_pedido as number,
        getDisplayValue: (item) => `Pedido #${item.num_pedido}`,
        title: "Pedido",
        searchKey: "num_pedido",
      },
    },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ num_factura: Math.max(...data.map((d) => d.num_factura), 5000) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Factura) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }

  const handleDelete = (item: Factura) => {
    setData(data.filter((d) => d.num_factura !== item.num_factura))
    toast({ title: "Factura eliminada" })
  }

  const handleSubmit = () => {
    const newItem = formValues as Factura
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
        searchKey="num_factura"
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
