"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type Pedido, type Cliente } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const statusColors: Record<string, string> = {
  Pendiente: "bg-warning/20 text-warning border-warning/30",
  "En Proceso": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Completado: "bg-success/20 text-success border-success/30",
  Entregado: "bg-muted text-muted-foreground border-muted",
}

export default function PedidosPage() {
  const [data, setData] = useState<Pedido[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Pedido | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pedidosRes, clientesRes] = await Promise.all([api.pedidos.getAll(), api.clientes.getAll()])
        setData(pedidosRes)
        setClientes(clientesRes)
      } catch (error) {
        toast({ title: "Error al cargar datos", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const columns: Column<Pedido>[] = useMemo(
    () => [
      { key: "num_pedido", header: "# Pedido" },
      {
        key: "doc_cliente",
        header: "Cliente",
        render: (item) => clientes.find((c) => c.documento === item.doc_cliente)?.nombre || item.doc_cliente,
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
    ],
    [clientes],
  )

  const formFields: FormField[] = useMemo(
    () => [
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
          data: clientes,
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
    ],
    [clientes],
  )

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((item: Pedido) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: Pedido) => {
      try {
        await api.pedidos.delete(item.num_pedido)
        setData((prev) => prev.filter((d) => d.num_pedido !== item.num_pedido))
        toast({ title: "Pedido eliminado" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      const newItem = formValues as Pedido
      if (editingItem) {
        const updated = await api.pedidos.update(editingItem.num_pedido, newItem)
        setData((prev) => prev.map((d) => (d.num_pedido === editingItem.num_pedido ? updated : d)))
        toast({ title: "Pedido actualizado" })
      } else {
        const created = await api.pedidos.create(newItem)
        setData((prev) => [...prev, created])
        toast({ title: "Pedido creado" })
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
