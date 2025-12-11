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
import { Trash2, Package, Search, School, ShoppingBag } from "lucide-react"
import type { Cliente, Uniforme, Producto, DetallePedido, Pedido, Colegio } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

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

  // Reset form when dialog opens/closes or editing item changes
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
        // Reset for new pedido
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

  const calcularTotal = () => {
    return detalles.reduce((sum, d) => sum + d.cantidad * d.precio_unidad, 0)
  }

  const handleSubmit = async () => {
    if (!clienteId || !fechaEncargo || !fechaEntrega) {
      return
    }

    if (detalles.length === 0) {
      return
    }

    setLoading(true)
    try {
      const pedidoData = {
        pedido: {
          doc_cliente: clienteId,
          fecha_encargo: toISODate(fechaEncargo),
          fecha_entrega: toISODate(fechaEntrega),
          abono: Number.parseFloat(abono) || 0,
          estado,
        },
        detalles: detalles.map((d) => ({
          cod_producto: d.cod_producto,
          tipo_producto: d.tipo_producto,
          cantidad: d.cantidad,
          medidas: d.medidas,
          observaciones: d.observaciones,
          precio_unidad: d.precio_unidad,
        })),
      }
      console.log("[v0] Datos del pedido a enviar:", JSON.stringify(pedidoData, null, 2))

      await onSubmit(pedidoData)
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Error al guardar pedido:", error)
    } finally {
      setLoading(false)
    }
  }

  const selectedCliente = clientes.find((c) => c.documento === clienteId)

  // Filtrar clientes por búsqueda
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

  const abonoNumerico = Number.parseFloat(abono) || 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingPedido ? "Editar Pedido" : "Nuevo Pedido"}</DialogTitle>
          <DialogDescription>
            {editingPedido ? "Modifica los datos del pedido y sus productos" : "Crea un nuevo pedido con sus productos"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Información del pedido */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              Información del Pedido
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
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
                  <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                    <div>
                      <p className="font-medium">{selectedCliente.nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        Doc: {selectedCliente.documento} | {selectedCliente.direccion} | {selectedCliente.telefono}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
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

              {/* Fechas */}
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
                />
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
          </div>

          {/* Productos del pedido */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                Productos del Pedido
              </h3>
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

            {detalles.length === 0 ? (
              <div className="border border-dashed rounded-lg p-8 text-center text-muted-foreground">
                <Package className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>No hay productos agregados</p>
                <p className="text-sm">Haz clic en "Uniforme" o "Producto" para comenzar</p>
              </div>
            ) : (
              <div className="space-y-4">
                {detalles.map((detalle, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-4 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium flex items-center gap-2">
                        {detalle.tipo_producto === "uniforme" ? (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                            <School className="h-3 w-3 mr-1" />
                            Uniforme
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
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
                        className="text-destructive hover:text-destructive"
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
                            {/* Uniforme seleccionado */}
                            <div className="flex items-center justify-between p-3 border rounded-lg bg-background">
                              <div>
                                <p className="font-medium">{(detalle.item as Uniforme).tipo_uniforme}</p>
                                <p className="text-sm text-muted-foreground">
                                  Color: {(detalle.item as Uniforme).color} | Tela:{" "}
                                  {(detalle.item as Uniforme).tipo_tela} | Colegio:{" "}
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

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div>
                                <Label>Precio *</Label>
                                <Input
                                  type="text"
                                  inputMode="decimal"
                                  value={detalle.precio_unidad || ""}
                                  onChange={(e) => {
                                    const value = handleNumericInput(e.target.value)
                                    handleDetalleChange(index, "precio_unidad", Number.parseFloat(value) || 0)
                                  }}
                                  placeholder="0"
                                />
                              </div>
                              <div>
                                <Label>Cantidad *</Label>
                                <Input
                                  type="text"
                                  inputMode="numeric"
                                  value={detalle.cantidad || ""}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/[^0-9]/g, "")
                                    handleDetalleChange(index, "cantidad", Number.parseInt(value) || 0)
                                  }}
                                  placeholder="1"
                                />
                              </div>
                              <div>
                                <Label>Talla</Label>
                                <Input
                                  value={detalle.medidas || ""}
                                  onChange={(e) => handleDetalleChange(index, "medidas", e.target.value)}
                                  placeholder="Ej: S, M, L, XL..."
                                />
                              </div>
                              <div>
                                <Label>Observaciones</Label>
                                <Input
                                  value={detalle.observaciones || ""}
                                  onChange={(e) => handleDetalleChange(index, "observaciones", e.target.value)}
                                  placeholder="Notas adicionales..."
                                />
                              </div>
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
                                          <TableCell>{producto.talla || "-"}</TableCell>
                                          <TableCell>
                                            <Badge variant="outline">
                                              {producto.sexo === "M" ? "Masculino" : "Femenino"}
                                            </Badge>
                                          </TableCell>
                                          <TableCell className="font-medium text-green-600">
                                            ${producto.precio?.toLocaleString()}
                                          </TableCell>
                                          <TableCell>
                                            <Badge
                                              variant={producto.cantidad_existencia > 0 ? "default" : "destructive"}
                                            >
                                              {producto.cantidad_existencia}
                                            </Badge>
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
                            <div className="flex items-center justify-between p-3 border rounded-lg bg-background">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium">{(detalle.item as Producto).nombre}</p>
                                  <Badge variant="outline">{(detalle.item as Producto).categoria}</Badge>
                                  <Badge variant="secondary">
                                    {(detalle.item as Producto).sexo === "M" ? "Masculino" : "Femenino"}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {(detalle.item as Producto).descripcion} | Talla:{" "}
                                  {(detalle.item as Producto).talla || "N/A"} | Stock:{" "}
                                  {(detalle.item as Producto).cantidad_existencia}
                                </p>
                                <p className="text-sm font-medium text-green-600">
                                  Precio: ${(detalle.item as Producto).precio?.toLocaleString()}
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

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div>
                                <Label>Cantidad *</Label>
                                <Input
                                  type="text"
                                  inputMode="numeric"
                                  value={detalle.cantidad || ""}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/[^0-9]/g, "")
                                    handleDetalleChange(index, "cantidad", Number.parseInt(value) || 0)
                                  }}
                                  placeholder="1"
                                />
                              </div>
                              <div>
                                <Label>Precio Unidad</Label>
                                <Input
                                  type="text"
                                  value={`$${detalle.precio_unidad?.toLocaleString()}`}
                                  disabled
                                  className="bg-muted"
                                />
                              </div>
                              <div>
                                <Label>Observaciones</Label>
                                <Input
                                  value={detalle.observaciones || ""}
                                  onChange={(e) => handleDetalleChange(index, "observaciones", e.target.value)}
                                  placeholder="Notas adicionales..."
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {detalle.cantidad > 0 && detalle.precio_unidad > 0 && (
                      <div className="text-right text-sm pt-2 border-t">
                        Subtotal:{" "}
                        <span className="font-medium text-lg">
                          ${(detalle.cantidad * detalle.precio_unidad).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Total */}
            {detalles.length > 0 && (
              <div className="flex justify-between items-center pt-4 border-t">
                <div>
                  <span className="text-muted-foreground">{detalles.length} item(s)</span>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Total:{" "}
                    <span className="font-bold text-lg text-foreground">${calcularTotal().toLocaleString()}</span>
                  </p>
                  {abonoNumerico > 0 && (
                    <p className="text-sm">
                      Pendiente:{" "}
                      <span className="font-medium text-destructive">
                        ${(calcularTotal() - abonoNumerico).toLocaleString()}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || !clienteId || !fechaEncargo || !fechaEntrega || detalles.length === 0}
          >
            {loading ? "Guardando..." : editingPedido ? "Actualizar" : "Crear Pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
