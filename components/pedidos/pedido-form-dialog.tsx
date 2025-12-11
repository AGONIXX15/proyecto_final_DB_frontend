"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Package, Search, School, ShoppingBag, AlertCircle, CalendarDays, User, CreditCard } from "lucide-react"
import type { Cliente, Uniforme, Producto, DetallePedido, Pedido, Colegio } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface DetalleItem {
  cod_producto: number
  tipo_producto: "uniforme" | "producto"
  cantidad: number
  medidas: string
  observaciones: string
  precio_unidad: number
  talla?: string
  item?: Uniforme | Producto
}

interface PedidoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: {
    pedido: Omit<Pedido, "num_pedido">
    detalles: Omit<DetallePedido, "num_pedido">[]
  }) => Promise<void>
  clientes: Cliente[]
  uniformes: Uniforme[]
  productos: Producto[]
  colegios: Colegio[]
  editingPedido?: Pedido | null
  editingDetalles?: DetallePedido[]
}

const handleNumericInput = (value: string): string => {
  return value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1")
}

const toISODate = (dateString: string): string => {
  if (!dateString) return dateString
  if (dateString.includes("T")) return dateString
  return `${dateString}T00:00:00Z`
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(value)
}

export function PedidoFormDialog({
  open,
  onOpenChange,
  onSubmit,
  clientes,
  uniformes,
  productos,
  colegios,
  editingPedido,
  editingDetalles,
}: PedidoFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [clienteId, setClienteId] = useState<number | null>(null)
  const [clienteSearch, setClienteSearch] = useState("")
  const [fechaEncargo, setFechaEncargo] = useState("")
  const [fechaEntrega, setFechaEntrega] = useState("")
  const [abono, setAbono] = useState("")
  const [estado, setEstado] = useState("Pendiente")
  const [detalles, setDetalles] = useState<DetalleItem[]>([])

  const [uniformeSearch, setUniformeSearch] = useState("")
  const [productoSearch, setProductoSearch] = useState("")
  const [activeSearchIndex, setActiveSearchIndex] = useState<number | null>(null)

  const getColegioNombre = (idColegio: number) => {
    return colegios.find((c) => c.id_colegio === idColegio)?.nombre || "Sin colegio"
  }

  const uniformesConColegio = useMemo(() => {
    return uniformes.map((u) => ({
      ...u,
      nombre_colegio: getColegioNombre(u.id_colegio),
    }))
  }, [uniformes, colegios])

  const calcularTotal = () => {
    return detalles.reduce((sum, d) => sum + d.cantidad * d.precio_unidad, 0)
  }

  const totalPedido = calcularTotal()
  const abonoNumerico = Number.parseFloat(abono) || 0
  const abonoExcedido = abonoNumerico > totalPedido && totalPedido > 0
  const saldoPendiente = totalPedido - abonoNumerico

  useEffect(() => {
    if (open) {
      if (editingPedido) {
        setClienteId(editingPedido.doc_cliente)
        setFechaEncargo(editingPedido.fecha_encargo?.split("T")[0] || "")
        setFechaEntrega(editingPedido.fecha_entrega?.split("T")[0] || "")
        setAbono(String(editingPedido.abono || ""))
        setEstado(editingPedido.estado)

        if (editingDetalles && editingDetalles.length > 0) {
          setDetalles(
            editingDetalles.map((d) => {
              const isUniforme = d.tipo_producto === "uniforme"
              return {
                cod_producto: d.cod_producto,
                tipo_producto: d.tipo_producto || "uniforme",
                cantidad: d.cantidad,
                medidas: d.medidas,
                observaciones: d.observaciones,
                precio_unidad: d.precio_unidad || 0,
                item: isUniforme
                  ? uniformes.find((u) => u.id_uniforme === d.cod_producto)
                  : productos.find((p) => p.cod_producto === d.cod_producto),
              }
            }),
          )
        } else {
          setDetalles([])
        }
      } else {
        setClienteId(null)
        setClienteSearch("")
        setFechaEncargo(new Date().toISOString().split("T")[0])
        setFechaEntrega("")
        setAbono("")
        setEstado("Pendiente")
        setDetalles([])
      }
      setUniformeSearch("")
      setProductoSearch("")
      setActiveSearchIndex(null)
    }
  }, [open, editingPedido, editingDetalles, uniformes, productos])

  const handleAddDetalle = (tipo: "uniforme" | "producto") => {
    setDetalles([
      ...detalles,
      {
        cod_producto: 0,
        tipo_producto: tipo,
        cantidad: 1,
        medidas: "",
        observaciones: "",
        precio_unidad: 0,
        talla: "",
      },
    ])
  }

  const handleRemoveDetalle = (index: number) => {
    setDetalles(detalles.filter((_, i) => i !== index))
    if (activeSearchIndex === index) {
      setActiveSearchIndex(null)
      setUniformeSearch("")
      setProductoSearch("")
    }
  }

  const handleSelectUniforme = (index: number, uniforme: Uniforme) => {
    const newDetalles = [...detalles]
    newDetalles[index] = {
      ...newDetalles[index],
      cod_producto: uniforme.id_uniforme,
      item: uniforme,
    }
    setDetalles(newDetalles)
    setActiveSearchIndex(null)
    setUniformeSearch("")
  }

  const handleSelectProducto = (index: number, producto: Producto) => {
    const newDetalles = [...detalles]
    newDetalles[index] = {
      ...newDetalles[index],
      cod_producto: producto.cod_producto,
      precio_unidad: producto.precio,
      talla: producto.talla,
      item: producto,
    }
    setDetalles(newDetalles)
    setActiveSearchIndex(null)
    setProductoSearch("")
  }

  const handleDetalleChange = (index: number, field: keyof DetalleItem, value: string | number) => {
    const newDetalles = [...detalles]
    newDetalles[index] = {
      ...newDetalles[index],
      [field]: value,
    }
    setDetalles(newDetalles)
  }

  const handleSubmit = async () => {
    if (!clienteId || !fechaEncargo || !fechaEntrega) {
      return
    }

    if (detalles.length === 0) {
      return
    }

    if (abonoExcedido) {
      return
    }

    setLoading(true)
    try {
      const pedidoData = {
        pedido: {
          ...(editingPedido && { num_pedido: editingPedido.num_pedido }),
          doc_cliente: clienteId,
          fecha_encargo: toISODate(fechaEncargo),
          fecha_entrega: toISODate(fechaEntrega),
          abono: abonoNumerico,
          estado,
        },
        detalles: detalles.map((d) => ({
          ...(editingPedido && { num_pedido: editingPedido.num_pedido }),
          cod_producto: d.cod_producto,
          tipo_producto: d.tipo_producto,
          cantidad: d.cantidad,
          medidas: d.medidas,
          observaciones: d.observaciones,
          precio_unidad: d.precio_unidad,
        })),
      }

      console.log("[v0] Datos del pedido a enviar:", pedidoData)
      await onSubmit(pedidoData)
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Error al guardar pedido:", error)
    } finally {
      setLoading(false)
    }
  }

  const selectedCliente = clientes.find((c) => c.documento === clienteId)

  const filteredClientes = clientes.filter(
    (c) =>
      c.nombre.toLowerCase().includes(clienteSearch.toLowerCase()) || c.documento.toString().includes(clienteSearch),
  )

  const filteredUniformes = uniformesConColegio.filter((u) => {
    const search = uniformeSearch.toLowerCase()
    return (
      u.tipo_uniforme.toLowerCase().includes(search) ||
      u.color.toLowerCase().includes(search) ||
      u.nombre_colegio.toLowerCase().includes(search) ||
      u.tipo_tela.toLowerCase().includes(search)
    )
  })

  const filteredProductos = productos.filter((p) => {
    const search = productoSearch.toLowerCase()
    return (
      p.nombre.toLowerCase().includes(search) ||
      p.categoria.toLowerCase().includes(search) ||
      p.descripcion?.toLowerCase().includes(search)
    )
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-2xl font-bold">
            {editingPedido ? `Editar Pedido #${editingPedido.num_pedido}` : "Nuevo Pedido"}
          </DialogTitle>
          <DialogDescription>
            {editingPedido ? "Modifica los datos del pedido y sus productos" : "Crea un nuevo pedido con sus productos"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Información del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nombre o documento..."
                    value={clienteSearch}
                    onChange={(e) => setClienteSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                {clienteSearch && !selectedCliente && (
                  <div className="border rounded-lg max-h-48 overflow-y-auto">
                    {filteredClientes.length === 0 ? (
                      <p className="p-3 text-sm text-muted-foreground text-center">No se encontraron clientes</p>
                    ) : (
                      filteredClientes.slice(0, 5).map((cliente) => (
                        <button
                          key={cliente.documento}
                          type="button"
                          className="w-full p-3 text-left hover:bg-muted/50 transition-colors border-b last:border-b-0"
                          onClick={() => {
                            setClienteId(cliente.documento)
                            setClienteSearch("")
                          }}
                        >
                          <p className="font-medium">{cliente.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            Doc: {cliente.documento} | Tel: {cliente.telefono}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                )}
                {selectedCliente && (
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-primary/5 border-primary/20">
                    <div>
                      <p className="font-semibold text-lg">{selectedCliente.nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        Documento: {selectedCliente.documento} | Tel: {selectedCliente.telefono}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setClienteId(null)
                        setClienteSearch("")
                      }}
                    >
                      Cambiar
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                Fechas y Estado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fecha_encargo">Fecha de Encargo *</Label>
                  <Input
                    id="fecha_encargo"
                    type="date"
                    value={fechaEncargo}
                    onChange={(e) => setFechaEncargo(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fecha_entrega">Fecha de Entrega *</Label>
                  <Input
                    id="fecha_entrega"
                    type="date"
                    value={fechaEntrega}
                    onChange={(e) => setFechaEntrega(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="abono">Abono</Label>
                  <Input
                    id="abono"
                    type="text"
                    inputMode="decimal"
                    value={abono}
                    onChange={(e) => setAbono(handleNumericInput(e.target.value))}
                    placeholder="0"
                    className={abonoExcedido ? "border-destructive" : ""}
                  />
                  {abonoExcedido && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Excede el total
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estado">Estado</Label>
                  <Select value={estado} onValueChange={setEstado}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                      <SelectItem value="En Proceso">En Proceso</SelectItem>
                      <SelectItem value="Completado">Completado</SelectItem>
                      <SelectItem value="Entregado">Entregado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Productos del Pedido
                </CardTitle>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => handleAddDetalle("uniforme")}>
                    <School className="h-4 w-4 mr-1" />
                    Uniforme
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => handleAddDetalle("producto")}>
                    <ShoppingBag className="h-4 w-4 mr-1" />
                    Producto
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {detalles.length === 0 ? (
                <div className="border border-dashed rounded-lg p-8 text-center text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p className="font-medium">No hay productos agregados</p>
                  <p className="text-sm">Haz clic en "Uniforme" o "Producto" para comenzar</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {detalles.map((detalle, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-4 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium flex items-center gap-2">
                          {detalle.tipo_producto === "uniforme" ? (
                            <Badge
                              variant="secondary"
                              className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                            >
                              <School className="h-3 w-3 mr-1" />
                              Uniforme
                            </Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            >
                              <ShoppingBag className="h-3 w-3 mr-1" />
                              Producto
                            </Badge>
                          )}
                          Item #{index + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveDetalle(index)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {detalle.tipo_producto === "uniforme" && (
                        <>
                          {!detalle.item ? (
                            <div className="space-y-2">
                              <Label>Buscar Uniforme *</Label>
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  placeholder="Buscar por tipo, color o colegio..."
                                  value={activeSearchIndex === index ? uniformeSearch : ""}
                                  onChange={(e) => {
                                    setActiveSearchIndex(index)
                                    setUniformeSearch(e.target.value)
                                  }}
                                  onFocus={() => setActiveSearchIndex(index)}
                                  className="pl-9"
                                />
                              </div>
                              {activeSearchIndex === index && (
                                <div className="border rounded-lg overflow-hidden">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Color</TableHead>
                                        <TableHead>Tela</TableHead>
                                        <TableHead>Colegio</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {filteredUniformes.length === 0 ? (
                                        <TableRow>
                                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                                            No se encontraron uniformes
                                          </TableCell>
                                        </TableRow>
                                      ) : (
                                        filteredUniformes.slice(0, 5).map((uniforme) => (
                                          <TableRow
                                            key={uniforme.id_uniforme}
                                            className="cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSelectUniforme(index, uniforme)}
                                          >
                                            <TableCell className="font-medium">{uniforme.tipo_uniforme}</TableCell>
                                            <TableCell>{uniforme.color}</TableCell>
                                            <TableCell>{uniforme.tipo_tela}</TableCell>
                                            <TableCell>
                                              <Badge variant="outline">{uniforme.nombre_colegio}</Badge>
                                            </TableCell>
                                            <TableCell>
                                              <Button size="sm" variant="ghost">
                                                Seleccionar
                                              </Button>
                                            </TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-semibold">{(detalle.item as Uniforme).tipo_uniforme}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {(detalle.item as Uniforme).color} | {(detalle.item as Uniforme).tipo_tela} |{" "}
                                      {getColegioNombre((detalle.item as Uniforme).id_colegio)}
                                    </p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newDetalles = [...detalles]
                                      newDetalles[index] = { ...newDetalles[index], cod_producto: 0, item: undefined }
                                      setDetalles(newDetalles)
                                    }}
                                  >
                                    Cambiar
                                  </Button>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-xs">Precio *</Label>
                                  <Input
                                    type="text"
                                    inputMode="decimal"
                                    value={detalle.precio_unidad}
                                    onChange={(e) =>
                                      handleDetalleChange(
                                        index,
                                        "precio_unidad",
                                        Number(handleNumericInput(e.target.value)) || 0,
                                      )
                                    }
                                    placeholder="0"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Cantidad *</Label>
                                  <Input
                                    type="number"
                                    min="1"
                                    value={detalle.cantidad}
                                    onChange={(e) =>
                                      handleDetalleChange(index, "cantidad", Number.parseInt(e.target.value) || 1)
                                    }
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Talla</Label>
                                  <Input
                                    value={detalle.talla || ""}
                                    onChange={(e) => handleDetalleChange(index, "talla", e.target.value)}
                                    placeholder="Ej: M, L, 12"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Medidas</Label>
                                  <Input
                                    value={detalle.medidas}
                                    onChange={(e) => handleDetalleChange(index, "medidas", e.target.value)}
                                    placeholder="Ej: 90-60-90"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Observaciones</Label>
                                <Input
                                  value={detalle.observaciones}
                                  onChange={(e) => handleDetalleChange(index, "observaciones", e.target.value)}
                                  placeholder="Notas adicionales..."
                                />
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {detalle.tipo_producto === "producto" && (
                        <>
                          {!detalle.item ? (
                            <div className="space-y-2">
                              <Label>Buscar Producto *</Label>
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  placeholder="Buscar por nombre, categoría..."
                                  value={activeSearchIndex === index ? productoSearch : ""}
                                  onChange={(e) => {
                                    setActiveSearchIndex(index)
                                    setProductoSearch(e.target.value)
                                  }}
                                  onFocus={() => setActiveSearchIndex(index)}
                                  className="pl-9"
                                />
                              </div>
                              {activeSearchIndex === index && (
                                <div className="border rounded-lg overflow-hidden">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Categoría</TableHead>
                                        <TableHead>Talla</TableHead>
                                        <TableHead>Sexo</TableHead>
                                        <TableHead>Precio</TableHead>
                                        <TableHead>Stock</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {filteredProductos.length === 0 ? (
                                        <TableRow>
                                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                                            No se encontraron productos
                                          </TableCell>
                                        </TableRow>
                                      ) : (
                                        filteredProductos.slice(0, 5).map((producto) => (
                                          <TableRow
                                            key={producto.cod_producto}
                                            className="cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSelectProducto(index, producto)}
                                          >
                                            <TableCell className="font-medium">{producto.nombre}</TableCell>
                                            <TableCell>{producto.categoria}</TableCell>
                                            <TableCell>{producto.talla}</TableCell>
                                            <TableCell>
                                              <Badge variant="outline">{producto.sexo === "M" ? "Masc" : "Fem"}</Badge>
                                            </TableCell>
                                            <TableCell className="font-medium text-green-600">
                                              {formatCurrency(producto.precio)}
                                            </TableCell>
                                            <TableCell>{producto.cantidad_existencia}</TableCell>
                                            <TableCell>
                                              <Button size="sm" variant="ghost">
                                                Seleccionar
                                              </Button>
                                            </TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-semibold">{(detalle.item as Producto).nombre}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {(detalle.item as Producto).categoria} | Talla: {(detalle.item as Producto).talla}{" "}
                                      |{" "}
                                      <span className="text-green-600 font-medium">
                                        {formatCurrency((detalle.item as Producto).precio)}
                                      </span>
                                    </p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newDetalles = [...detalles]
                                      newDetalles[index] = {
                                        ...newDetalles[index],
                                        cod_producto: 0,
                                        precio_unidad: 0,
                                        item: undefined,
                                      }
                                      setDetalles(newDetalles)
                                    }}
                                  >
                                    Cambiar
                                  </Button>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-xs">Precio</Label>
                                  <Input
                                    type="text"
                                    value={formatCurrency(detalle.precio_unidad)}
                                    disabled
                                    className="bg-muted"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Cantidad *</Label>
                                  <Input
                                    type="number"
                                    min="1"
                                    value={detalle.cantidad}
                                    onChange={(e) =>
                                      handleDetalleChange(index, "cantidad", Number.parseInt(e.target.value) || 1)
                                    }
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Medidas</Label>
                                  <Input
                                    value={detalle.medidas}
                                    onChange={(e) => handleDetalleChange(index, "medidas", e.target.value)}
                                    placeholder="Opcional"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Observaciones</Label>
                                <Input
                                  value={detalle.observaciones}
                                  onChange={(e) => handleDetalleChange(index, "observaciones", e.target.value)}
                                  placeholder="Notas adicionales..."
                                />
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {/* Subtotal del item */}
                      {detalle.item && (
                        <div className="pt-2 border-t flex justify-end">
                          <p className="text-sm">
                            Subtotal:{" "}
                            <span className="font-semibold">
                              {formatCurrency(detalle.cantidad * detalle.precio_unidad)}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {detalles.length > 0 && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Resumen del Pedido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Productos ({detalles.length})</span>
                    <span>{formatCurrency(totalPedido)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Abono</span>
                    <span className="text-green-600">- {formatCurrency(abonoNumerico)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Saldo Pendiente</span>
                    <span className={saldoPendiente > 0 ? "text-orange-600" : "text-green-600"}>
                      {formatCurrency(Math.max(0, saldoPendiente))}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {abonoExcedido && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                El abono ({formatCurrency(abonoNumerico)}) no puede ser mayor al total del pedido (
                {formatCurrency(totalPedido)})
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !clienteId || !fechaEncargo || !fechaEntrega || detalles.length === 0 || abonoExcedido}
          >
            {loading ? "Guardando..." : editingPedido ? "Actualizar Pedido" : "Crear Pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
