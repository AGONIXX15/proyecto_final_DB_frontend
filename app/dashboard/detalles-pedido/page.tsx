"use client"

import { useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockDetallesPedido, mockPedidos, mockUniformes } from "@/lib/mock-data"
import type { DetallePedido } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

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
      type: "select",
      required: true,
      options: mockPedidos.map((p) => ({ value: String(p.num_pedido), label: `Pedido #${p.num_pedido}` })),
    },
    {
      key: "cod_producto",
      label: "Producto",
      type: "select",
      required: true,
      options: mockUniformes.map((u) => ({ value: String(u.id_uniforme), label: u.tipo_uniforme })),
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
    setFormValues({
      ...item,
      num_pedido: String(item.num_pedido),
      cod_producto: String(item.cod_producto),
    })
    setFormOpen(true)
  }

  const handleDelete = (item: DetallePedido) => {
    setData(data.filter((d) => !(d.num_pedido === item.num_pedido && d.cod_producto === item.cod_producto)))
    toast({ title: "Detalle eliminado" })
  }

  const handleSubmit = () => {
    const newItem = {
      ...formValues,
      num_pedido: Number(formValues.num_pedido),
      cod_producto: Number(formValues.cod_producto),
    } as DetallePedido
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
