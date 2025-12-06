"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Factura, type Pedido, type Cliente } from "@/lib/api"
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
  const [data, setData] = useState<Factura[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Factura | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [facturasRes, pedidosRes, clientesRes] = await Promise.all([
          api.facturas.getAll(),
          api.pedidos.getAll(),
          api.clientes.getAll(),
        ])
        setData(facturasRes)
        setPedidos(pedidosRes)
        setClientes(clientesRes)
      } catch (error) {
        toast({ title: "Error al cargar datos", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const pedidosWithCliente = useMemo(
    () =>
      pedidos.map((p) => ({
        ...p,
        cliente_nombre: clientes.find((c) => c.documento === p.doc_cliente)?.nombre || "N/A",
      })),
    [pedidos, clientes],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "fecha", label: "Fecha", type: "date", required: true },
      { key: "total", label: "Total", type: "number", required: true },
      {
        key: "num_pedido",
        label: "Pedido",
        type: "search-select",
        required: true,
        placeholder: "Buscar pedido...",
        searchSelectConfig: {
          data: pedidosWithCliente,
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
    ],
    [pedidosWithCliente],
  )

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((item: Factura) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Factura) => {
      try {
        await api.facturas.delete(item.num_factura)
        setData((prev) => prev.filter((d) => d.num_factura !== item.num_factura))
        toast({ title: "Factura eliminada" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      const newItem = formValues as Factura
      if (editingItem) {
        const updated = await api.facturas.update(editingItem.num_factura, newItem)
        setData((prev) => prev.map((d) => (d.num_factura === editingItem.num_factura ? updated : d)))
        toast({ title: "Factura actualizada" })
      } else {
        const created = await api.facturas.create(newItem)
        setData((prev) => [...prev, created])
        toast({ title: "Factura creada" })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [formValues, editingItem, toast])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Cargando...</div>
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
