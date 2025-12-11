"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { api } from "@/lib/api"
import { formatDate, formatCurrency } from "@/lib/utils"
import type { Pedido, Cliente, DetallePedido, Uniforme, Producto } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Search, RefreshCw, Loader2, PackageCheck, AlertCircle, CheckCircle2, Receipt } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function EntregasPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [detallesPedido, setDetallesPedido] = useState<DetallePedido[]>([])
  const [uniformes, setUniformes] = useState<Uniforme[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [entregarDialogOpen, setEntregarDialogOpen] = useState(false)
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null)
  const [processingEntrega, setProcessingEntrega] = useState(false)
  const { toast } = useToast()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [pedidosData, clientesData, detallesData, uniformesData, productosData] = await Promise.all([
        api.pedidos.getAll(),
        api.clientes.getAll(),
        api.detallesPedido.getAll(),
        api.uniformes.getAll(),
        api.productos.getAll(),
      ])
      setPedidos(pedidosData)
      setClientes(clientesData)
      setDetallesPedido(detallesData)
      setUniformes(uniformesData)
      setProductos(productosData)
    } catch (error) {
      console.error("Error loading data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filtrar solo pedidos pendientes
  const pedidosPendientes = useMemo(() => {
    return pedidos.filter((p) => p.estado === "Pendiente")
  }, [pedidos])

  // Filtrar por búsqueda
  const filteredPedidos = useMemo(() => {
    if (!search) return pedidosPendientes
    const searchLower = search.toLowerCase()
    return pedidosPendientes.filter((p) => {
      const cliente = clientes.find((c) => c.documento === p.doc_cliente)
      return p.num_pedido.toString().includes(searchLower) || cliente?.nombre.toLowerCase().includes(searchLower)
    })
  }, [pedidosPendientes, clientes, search])

  const getClienteName = (docCliente: number) => {
    return clientes.find((c) => c.documento === docCliente)?.nombre || "-"
  }

  const getCliente = (docCliente: number) => {
    return clientes.find((c) => c.documento === docCliente)
  }

  const getDetallesForPedido = (numPedido: number) => {
    return detallesPedido.filter((d) => d.num_pedido === numPedido)
  }

  // Calcular total del pedido basado en los detalles
  const calcularTotalPedido = (numPedido: number) => {
    const detalles = getDetallesForPedido(numPedido)
    return detalles.reduce((total, detalle) => {
      const precioUnitario = detalle.precio_unidad || 0
      return total + precioUnitario * detalle.cantidad
    }, 0)
  }

  // Obtener nombre del producto/uniforme
  const getProductoNombre = (detalle: DetallePedido) => {
    if (detalle.tipo_producto === "uniforme") {
      const uniforme = uniformes.find((u) => u.id_uniforme === detalle.cod_producto)
      return uniforme ? `${uniforme.tipo_uniforme} - ${uniforme.color}` : `Uniforme #${detalle.cod_producto}`
    } else {
      const producto = productos.find((p) => p.cod_producto === detalle.cod_producto)
      return producto?.nombre || `Producto #${detalle.cod_producto}`
    }
  }

  const handleEntregarClick = (pedido: Pedido) => {
    setSelectedPedido(pedido)
    setEntregarDialogOpen(true)
  }

  const handleConfirmarEntrega = async () => {
    if (!selectedPedido) return

    setProcessingEntrega(true)
    try {
      const totalPedido = calcularTotalPedido(selectedPedido.num_pedido)

      // 1. Crear la factura
      const facturaData = {
        fecha: new Date().toISOString(),
        total: totalPedido,
        num_pedido: selectedPedido.num_pedido,
      }
      await api.facturas.create(facturaData)

      // 2. Actualizar el estado del pedido a "Entregado"
      await api.pedidos.update(selectedPedido.num_pedido, {
        ...selectedPedido,
        estado: "Entregado",
      })

      toast({
        title: "Pedido entregado",
        description: `El pedido #${selectedPedido.num_pedido} ha sido entregado y la factura generada correctamente.`,
      })

      setEntregarDialogOpen(false)
      setSelectedPedido(null)
      await loadData()
    } catch (error) {
      console.error("Error al entregar pedido:", error)
      toast({
        title: "Error",
        description: "No se pudo procesar la entrega. Intente nuevamente.",
        variant: "destructive",
      })
    } finally {
      setProcessingEntrega(false)
    }
  }

  // Datos del pedido seleccionado para el dialog
  const selectedPedidoTotal = selectedPedido ? calcularTotalPedido(selectedPedido.num_pedido) : 0
  const selectedPedidoSaldo = selectedPedido ? selectedPedidoTotal - selectedPedido.abono : 0
  const selectedPedidoDetalles = selectedPedido ? getDetallesForPedido(selectedPedido.num_pedido) : []
  const selectedCliente = selectedPedido ? getCliente(selectedPedido.doc_cliente) : null

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <PackageCheck className="h-5 w-5" />
                Entregas de Pedidos
              </CardTitle>
              <CardDescription>Gestiona las entregas de pedidos pendientes y genera facturas</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={loadData}>
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-warning/10 border-warning/30">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pedidos Pendientes</p>
                    <p className="text-2xl font-bold text-warning">{pedidosPendientes.length}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-warning/60" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-primary/10 border-primary/30">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total en Pedidos</p>
                    <p className="text-2xl font-bold text-primary">
                      {formatCurrency(pedidosPendientes.reduce((sum, p) => sum + calcularTotalPedido(p.num_pedido), 0))}
                    </p>
                  </div>
                  <Receipt className="h-8 w-8 text-primary/60" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-success/10 border-success/30">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Abonado</p>
                    <p className="text-2xl font-bold text-success">
                      {formatCurrency(pedidosPendientes.reduce((sum, p) => sum + p.abono, 0))}
                    </p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-success/60" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por # pedido o cliente..."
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
          ) : filteredPedidos.length === 0 ? (
            <div className="text-center py-12">
              <PackageCheck className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No hay pedidos pendientes por entregar</p>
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
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Abono</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPedidos.map((pedido) => {
                    const detalles = getDetallesForPedido(pedido.num_pedido)
                    const total = calcularTotalPedido(pedido.num_pedido)
                    const saldo = total - pedido.abono
                    return (
                      <TableRow key={pedido.num_pedido}>
                        <TableCell className="font-medium">#{pedido.num_pedido}</TableCell>
                        <TableCell>{getClienteName(pedido.doc_cliente)}</TableCell>
                        <TableCell>{formatDate(pedido.fecha_encargo)}</TableCell>
                        <TableCell>{formatDate(pedido.fecha_entrega)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{detalles.length} item(s)</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(total)}</TableCell>
                        <TableCell className="text-right text-success">{formatCurrency(pedido.abono)}</TableCell>
                        <TableCell className="text-right">
                          <span className={saldo > 0 ? "text-destructive font-medium" : "text-success"}>
                            {formatCurrency(saldo)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" onClick={() => handleEntregarClick(pedido)}>
                            <PackageCheck className="h-4 w-4 mr-2" />
                            Entregar
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Confirmación de Entrega */}
      <Dialog open={entregarDialogOpen} onOpenChange={setEntregarDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5" />
              Confirmar Entrega - Pedido #{selectedPedido?.num_pedido}
            </DialogTitle>
            <DialogDescription>Revisa los detalles del pedido antes de confirmar la entrega</DialogDescription>
          </DialogHeader>

          {selectedPedido && (
            <div className="space-y-4">
              {/* Info del Cliente */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Datos del Cliente</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Nombre:</span>
                    <p className="font-medium">{selectedCliente?.nombre || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Documento:</span>
                    <p className="font-medium">{selectedCliente?.documento || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Teléfono:</span>
                    <p className="font-medium">{selectedCliente?.telefono || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Dirección:</span>
                    <p className="font-medium">{selectedCliente?.direccion || "-"}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Detalle de Productos */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Productos del Pedido</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-center">Cantidad</TableHead>
                        <TableHead className="text-right">Precio Unit.</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPedidoDetalles.map((detalle, index) => (
                        <TableRow key={`${detalle.cod_producto}-${index}`}>
                          <TableCell>{getProductoNombre(detalle)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {detalle.tipo_producto}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">{detalle.cantidad}</TableCell>
                          <TableCell className="text-right">{formatCurrency(detalle.precio_unidad || 0)}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency((detalle.precio_unidad || 0) * detalle.cantidad)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Resumen de Pago */}
              <Card className={selectedPedidoSaldo > 0 ? "border-warning" : "border-success"}>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total del Pedido:</span>
                      <span className="font-medium">{formatCurrency(selectedPedidoTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Abono Recibido:</span>
                      <span className="text-success font-medium">{formatCurrency(selectedPedido.abono)}</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{selectedPedidoSaldo > 0 ? "Saldo Pendiente:" : "Estado:"}</span>
                        {selectedPedidoSaldo > 0 ? (
                          <span className="text-xl font-bold text-destructive">
                            {formatCurrency(selectedPedidoSaldo)}
                          </span>
                        ) : (
                          <Badge className="bg-success text-success-foreground">Pagado Completo</Badge>
                        )}
                      </div>
                      {selectedPedidoSaldo > 0 && (
                        <p className="text-sm text-warning mt-2 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          El cliente debe pagar {formatCurrency(selectedPedidoSaldo)} al momento de la entrega
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEntregarDialogOpen(false)} disabled={processingEntrega}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmarEntrega} disabled={processingEntrega}>
              {processingEntrega ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <PackageCheck className="h-4 w-4 mr-2" />
                  Confirmar Entrega y Generar Factura
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
