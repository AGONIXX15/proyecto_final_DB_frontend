"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockDetallesPedido, mockPedidos, mockUniformes, mockClientes } from "@/lib/mock-data"
import type { DetallePedido } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const columns: Column<DetallePedido>[] = [
  { key: "num_pedido", header: "# Pedido" },
  {
    key: "cod_producto",
    header: "Producto",
    render: (item) =>
      mockUniformes.find((u) => u.id_uniforme === item.cod_producto)?.tipo_uniforme || `Producto ${item.cod_producto}`,
  },
  { key: "cantidad", header: "Cantidad" },
  { key: "medidas", header: "Medidas" },
  { key: "observaciones", header: "Observaciones" },
]

export default function DetallesPedidoPage() {
  const [data, setData] = useState<DetallePedido[]>(mockDetallesPedido)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<DetallePedido | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const formFields: FormField[] = [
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
          { key: "fecha_encargo", header: "Fecha Encargo" },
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
    {
      key: "cod_producto",
      label: "Producto (Uniforme)",
      type: "search-select",
      required: true,
      placeholder: "Buscar uniforme...",
      searchSelectConfig: {
        data: mockUniformes,
        columns: [
          { key: "id_uniforme", header: "ID" },
          { key: "tipo_uniforme", header: "Tipo" },
          { key: "color", header: "Color" },
          { key: "tipo_tela", header: "Tela" },
        ],
        getRowId: (item) => item.id_uniforme as number,
        getDisplayValue: (item) => `${item.tipo_uniforme} - ${item.color}`,
        title: "Uniforme",
        searchKey: "tipo_uniforme",
      },
    },
    { key: "cantidad", label: "Cantidad", type: "number", required: true },
    { key: "medidas", label: "Medidas", type: "text", required: true },
    { key: "observaciones", label: "Observaciones", type: "textarea" },
  ]

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }

  const handleEdit = (item: DetallePedido) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }

  const handleDelete = (item: DetallePedido) => {
    setData(data.filter((d) => !(d.num_pedido === item.num_pedido && d.cod_producto === item.cod_producto)))
    toast({ title: "Detalle eliminado" })
  }

  const handleSubmit = () => {
    const newItem = formValues as DetallePedido
    if (editingItem) {
      setData(
        data.map((d) =>
          d.num_pedido === editingItem.num_pedido && d.cod_producto === editingItem.cod_producto ? newItem : d,
        ),
      )
      toast({ title: "Detalle actualizado" })
    } else {
      setData([...data, newItem])
      toast({ title: "Detalle creado" })
    }
    setFormOpen(false)
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Detalles de Pedido"
        description="Gestiona los productos de cada pedido"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="num_pedido"
        getRowId={(item) => `${item.num_pedido}-${item.cod_producto}`}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Detalle de Pedido"
        fields={formFields.map((f) => ({
          ...f,
          disabled: editingItem !== null && (f.key === "num_pedido" || f.key === "cod_producto"),
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
