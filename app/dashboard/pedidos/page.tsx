"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { api } from "@/lib/api"
import { formatDate, formatCurrency } from "@/lib/utils"
import type { Pedido, Cliente, Uniforme, Producto, DetallePedido, Colegio } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Search, Pencil, Trash2, RefreshCw, Loader2 } from "lucide-react"
import { PedidoFormDialog } from "@/components/pedidos/pedido-form-dialog"
import { DeleteConfirmDialog } from "@/components/crud/delete-confirm-dialog"

const statusColors: Record<string, string> = {
  Pendiente: "bg-warning/20 text-warning border-warning/30",
  "En Proceso": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Completado: "bg-success/20 text-success border-success/30",
  Entregado: "bg-muted text-muted-foreground border-muted",
}

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [uniformes, setUniformes] = useState<Uniforme[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [detallesPedido, setDetallesPedido] = useState<DetallePedido[]>([])
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  // Dialog states
  const [formOpen, setFormOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editingPedido, setEditingPedido] = useState<Pedido | null>(null)
  const [deletingPedido, setDeletingPedido] = useState<Pedido | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [pedidosData, clientesData, uniformesData, productosData, detallesData, colegiosData] = await Promise.all([
        api.pedidos.getAll(),
        api.clientes.getAll(),
        api.uniformes.getAll(),
        api.productos.getAll(),
        api.detallesPedido.getAll(),
        api.colegios.getAll(),
      ])
      setPedidos(pedidosData)
      setClientes(clientesData)
      setUniformes(uniformesData)
      setProductos(productosData)
      setDetallesPedido(detallesData)
      setColegios(colegiosData)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredPedidos = useMemo(() => {
    if (!search) return pedidos
    const searchLower = search.toLowerCase()
    return pedidos.filter((p) => {
      const cliente = clientes.find((c) => c.documento === p.doc_cliente)
      return (
        p.num_pedido.toString().includes(searchLower) ||
        cliente?.nombre.toLowerCase().includes(searchLower) ||
        p.estado.toLowerCase().includes(searchLower)
      )
    })
  }, [pedidos, clientes, search])

  const getClienteName = (docCliente: number) => {
    return clientes.find((c) => c.documento === docCliente)?.nombre || "-"
  }

  const getDetallesForPedido = (numPedido: number) => {
    return detallesPedido.filter((d) => d.num_pedido === numPedido)
  }

  const handleAdd = () => {
    setEditingPedido(null)
    setFormOpen(true)
  }

  const handleEdit = (pedido: Pedido) => {
    setEditingPedido(pedido)
    setFormOpen(true)
  }

  const handleDeleteClick = (pedido: Pedido) => {
    setDeletingPedido(pedido)
    setDeleteOpen(true)
  }

  const handleSubmit = async (data: {
    pedido: Omit<Pedido, "num_pedido">
    detalles: Omit<DetallePedido, "num_pedido">[]
  }) => {
    if (editingPedido) {
      await api.pedidos.updateWithDetails(editingPedido.num_pedido, data)
    } else {
      await api.pedidos.createWithDetails(data)
    }
    await loadData()
  }

  const handleDelete = async () => {
    if (!deletingPedido) return
    await api.pedidos.delete(deletingPedido.num_pedido)
    setDeleteOpen(false)
    setDeletingPedido(null)
    await loadData()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Pedidos</CardTitle>
              <CardDescription>Gestiona los pedidos de clientes con sus productos</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={loadData}>
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
              <Button onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Pedido
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por # pedido, cliente o estado..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead># Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fecha Encargo</TableHead>
                    <TableHead>Fecha Entrega</TableHead>
                    <TableHead>Productos</TableHead>
                    <TableHead>Abono</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPedidos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No se encontraron pedidos
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPedidos.map((pedido) => {
                      const detalles = getDetallesForPedido(pedido.num_pedido)
                      return (
                        <TableRow key={pedido.num_pedido}>
                          <TableCell className="font-medium">#{pedido.num_pedido}</TableCell>
                          <TableCell>{getClienteName(pedido.doc_cliente)}</TableCell>
                          <TableCell>{formatDate(pedido.fecha_encargo)}</TableCell>
                          <TableCell>{formatDate(pedido.fecha_entrega)}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{detalles.length} item(s)</Badge>
                          </TableCell>
                          <TableCell>{formatCurrency(pedido.abono)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusColors[pedido.estado] || ""}>
                              {pedido.estado}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(pedido)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteClick(pedido)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PedidoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
        clientes={clientes}
        uniformes={uniformes}
        productos={productos}
        colegios={colegios}
        editingPedido={editingPedido}
        editingDetalles={editingPedido ? getDetallesForPedido(editingPedido.num_pedido) : []}
      />

      {/* Delete Dialog */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="Eliminar Pedido"
        description={`¿Estás seguro de que deseas eliminar el pedido #${deletingPedido?.num_pedido}? Esta acción no se puede deshacer.`}
      />
    </div>
  )
}
