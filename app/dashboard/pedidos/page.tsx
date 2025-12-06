"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockPedidos, mockClientes } from "@/lib/mock-data"
import type { Pedido } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const statusColors: Record<string, string> = {
  Pendiente: "bg-warning/20 text-warning border-warning/30",
  "En Proceso": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Completado: "bg-success/20 text-success border-success/30",
  Entregado: "bg-muted text-muted-foreground border-muted",
}

const columns: Column<Pedido>[] = [
  { key: "num_pedido", header: "# Pedido" },
  {
    key: "doc_cliente",
    header: "Cliente",
    render: (item) => mockClientes.find((c) => c.documento === item.doc_cliente)?.nombre || item.doc_cliente,
  },
  { key: "fecha_encargo", header: "Fecha Encargo" },
  { key: "fecha_entrega", header: "Fecha Entrega" },
  {
    key: "abono",
    header: "Abono",
    render: (item) => `$${item.abono.toLocaleString()}`,
  },
  {
    key: "estado",
    header: "Estado",
    render: (item) => (
      <Badge variant="outline" className={statusColors[item.estado] || ""}>
        {item.estado}
      </Badge>
    ),
  },
]

export default function PedidosPage() {
  const [data, setData] = useState<Pedido[]>(mockPedidos)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Pedido | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const formFields: FormField[] = [
    { key: "fecha_encargo", label: "Fecha de Encargo", type: "date", required: true },
    { key: "fecha_entrega", label: "Fecha de Entrega", type: "date", required: true },
    { key: "abono", label: "Abono", type: "number", required: true },
    {
      key: "estado",
      label: "Estado",
      type: "select",
      required: true,
      options: [
        { value: "Pendiente", label: "Pendiente" },
        { value: "En Proceso", label: "En Proceso" },
        { value: "Completado", label: "Completado" },
        { value: "Entregado", label: "Entregado" },
      ],
    },
    { key: "medidas", label: "Medidas", type: "text", required: true },
    {
      key: "doc_cliente",
      label: "Cliente",
      type: "search-select",
      required: true,
      placeholder: "Buscar cliente...",
      searchSelectConfig: {
        data: mockClientes,
        columns: [
          { key: "documento", header: "Documento" },
          { key: "nombre", header: "Nombre" },
          { key: "telefono", header: "Teléfono" },
          { key: "direccion", header: "Dirección" },
        ],
        getRowId: (item) => item.documento as number,
        getDisplayValue: (item) => item.nombre as string,
        title: "Cliente",
        searchKey: "nombre",
      },
    },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ num_pedido: Math.max(...data.map((d) => d.num_pedido)) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Pedido) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }

  const handleDelete = (item: Pedido) => {
    setData(data.filter((d) => d.num_pedido !== item.num_pedido))
    toast({ title: "Pedido eliminado" })
  }

  const handleSubmit = () => {
    const newItem = formValues as Pedido
    if (editingItem) {
      setData(data.map((d) => (d.num_pedido === editingItem.num_pedido ? newItem : d)))
      toast({ title: "Pedido actualizado" })
    } else {
      setData([...data, newItem])
      toast({ title: "Pedido creado" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Pedidos"
        description="Gestiona los pedidos de clientes"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="num_pedido"
        getRowId={(item) => item.num_pedido}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Pedido"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
