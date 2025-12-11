"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { DataTable, type Column } from "@/components/crud/data-table"
import { EntityForm, type FormField } from "@/components/crud/entity-form"
import { LoadingState } from "@/components/crud/loading-state"
import { api } from "@/lib/api"
import type { DetallePedido, Pedido, Uniforme, Cliente } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

interface RelatedData {
  pedidos: Pedido[]
  uniformes: Uniforme[]
  clientes: Cliente[]
}

const formatDate = (dateString: string | undefined) => {
  if (!dateString) return "N/A"
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  } catch {
    return dateString
  }
}

export default function DetallesPedidoPage() {
  const [data, setData] = useState<DetallePedido[]>([])
  const [relatedData, setRelatedData] = useState<RelatedData>({ pedidos: [], uniformes: [], clientes: [] })
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<DetallePedido | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [detallesRes, pedidosRes, uniformesRes, clientesRes] = await Promise.all([
          api.detallesPedido.getAll(),
          api.pedidos.getAll(),
          api.uniformes.getAll(),
          api.clientes.getAll(),
        ])
        setData(detallesRes)
        setRelatedData({ pedidos: pedidosRes, uniformes: uniformesRes, clientes: clientesRes })
      } catch (error) {
        toast({ title: "Error al cargar datos", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const { pedidos, uniformes, clientes } = relatedData

  const pedidosWithCliente = useMemo(
    () =>
      pedidos.map((p) => ({
        ...p,
        cliente_nombre: clientes.find((c) => c.documento === p.doc_cliente)?.nombre || "N/A",
        fecha_encargo_formatted: formatDate(p.fecha_encargo),
      })),
    [pedidos, clientes],
  )

  const columns: Column<DetallePedido>[] = useMemo(
    () => [
      { key: "num_pedido", header: "# Pedido" },
      {
        key: "cod_producto",
        header: "Producto",
        render: (item) =>
          uniformes.find((u) => u.id_uniforme === item.cod_producto)?.tipo_uniforme || `Producto ${item.cod_producto}`,
      },
      { key: "cantidad", header: "Cantidad" },
      { key: "medidas", header: "Medidas" },
      { key: "observaciones", header: "Observaciones" },
    ],
    [uniformes],
  )

  const formFields: FormField[] = useMemo(
    () => [
      {
        key: "num_pedido",
        label: "Pedido",
        type: "search-select",
        required: true,
        placeholder: "Buscar pedido...",
        searchSelectConfig: {
          data: pedidosWithCliente as unknown as Record<string, unknown>[],
          columns: [
            { key: "num_pedido", header: "# Pedido" },
            { key: "cliente_nombre", header: "Cliente" },
            { key: "fecha_encargo_formatted", header: "Fecha Encargo" },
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
          data: uniformes as unknown as Record<string, unknown>[],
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
    ],
    [pedidosWithCliente, uniformes],
  )

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((item: DetallePedido) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: DetallePedido) => {
      try {
        await api.detallesPedido.delete(item.num_pedido, item.cod_producto)
        setData((prev) =>
          prev.filter((d) => !(d.num_pedido === item.num_pedido && d.cod_producto === item.cod_producto)),
        )
        toast({ title: "Detalle eliminado" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      const newItem = formValues as DetallePedido
      if (editingItem) {
        const updated = await api.detallesPedido.update(editingItem.num_pedido, editingItem.cod_producto, newItem)
        setData((prev) =>
          prev.map((d) =>
            d.num_pedido === editingItem.num_pedido && d.cod_producto === editingItem.cod_producto ? updated : d,
          ),
        )
        toast({ title: "Detalle actualizado" })
      } else {
        const created = await api.detallesPedido.create(newItem)
        setData((prev) => [...prev, created])
        toast({ title: "Detalle creado" })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [formValues, editingItem, toast])

  if (loading) return <LoadingState />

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
        getRowId={(item, index) => `${item.num_pedido}-${item.cod_producto}-${index ?? 0}`}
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
