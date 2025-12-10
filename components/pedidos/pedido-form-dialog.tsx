"use client"

import { useState, useEffect } from "react"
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
import { SearchTableSelect } from "@/components/crud/search-table-select"
import { Trash2, Package, Shirt, ShoppingBag } from "lucide-react"
import type { Cliente, Uniforme, Producto, DetallePedido, Pedido } from "@/lib/types"

interface DetalleItem {
  cod_producto: number
  tipo_producto: "uniforme" | "producto"
  cantidad: number
  medidas: string
  observaciones: string
  precio_unidad: number
  uniforme?: Uniforme
  producto?: Producto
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
  productos: Producto[] // Nuevo prop
  editingPedido?: Pedido | null
  editingDetalles?: DetallePedido[]
}

export function PedidoFormDialog({
  open,
  onOpenChange,
  onSubmit,
  clientes,
  uniformes,
  productos,
  editingPedido,
  editingDetalles,
}: PedidoFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [clienteId, setClienteId] = useState<number | null>(null)
  const [fechaEncargo, setFechaEncargo] = useState("")
  const [fechaEntrega, setFechaEntrega] = useState("")
  const [abono, setAbono] = useState(0)
  const [estado, setEstado] = useState("Pendiente")
  const [detalles, setDetalles] = useState<DetalleItem[]>([])

  // Reset form when dialog opens/closes or editing item changes
  useEffect(() => {
    if (open) {
      if (editingPedido) {
        setClienteId(editingPedido.doc_cliente)
        setFechaEncargo(editingPedido.fecha_encargo)
        setFechaEntrega(editingPedido.fecha_entrega)
        setAbono(editingPedido.abono)
        setEstado(editingPedido.estado)

        if (editingDetalles && editingDetalles.length > 0) {
          setDetalles(
            editingDetalles.map((d) => ({
              cod_producto: d.cod_producto,
              tipo_producto: d.tipo_producto || "uniforme",
              cantidad: d.cantidad,
              medidas: d.medidas,
              observaciones: d.observaciones,
              precio_unidad: d.precio_unidad || 0,
              uniforme:
                d.tipo_producto === "uniforme" ? uniformes.find((u) => u.id_uniforme === d.cod_producto) : undefined,
              producto:
                d.tipo_producto === "producto" ? productos.find((p) => p.id_producto === d.cod_producto) : undefined,
            })),
          )
        } else {
          setDetalles([])
        }
      } else {
        // Reset for new pedido
        setClienteId(null)
        setFechaEncargo(new Date().toISOString().split("T")[0])
        setFechaEntrega("")
        setAbono(0)
        setEstado("Pendiente")
        setDetalles([])
      }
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
      },
    ])
  }

  const handleRemoveDetalle = (index: number) => {
    setDetalles(detalles.filter((_, i) => i !== index))
  }

  const handleDetalleChange = (
    index: number,
    field: keyof DetalleItem,
    value: string | number | Uniforme | Producto,
  ) => {
    const newDetalles = [...detalles]
    if (field === "uniforme") {
      const uniforme = value as Uniforme
      newDetalles[index] = {
        ...newDetalles[index],
        cod_producto: uniforme.id_uniforme,
        uniforme,
      }
    } else if (field === "producto") {
      const producto = value as Producto
      newDetalles[index] = {
        ...newDetalles[index],
        cod_producto: producto.id_producto,
        precio_unidad: producto.precio, // Auto-fill price
        producto,
      }
    } else {
      newDetalles[index] = {
        ...newDetalles[index],
        [field]: value,
      }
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
      await onSubmit({
        pedido: {
          doc_cliente: clienteId,
          fecha_encargo: fechaEncargo,
          fecha_entrega: fechaEntrega,
          abono,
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
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Error al guardar pedido:", error)
    } finally {
      setLoading(false)
    }
  }

  const selectedCliente = clientes.find((c) => c.documento === clienteId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingPedido ? "Editar Pedido" : "Nuevo Pedido"}</DialogTitle>
          <DialogDescription>
            {editingPedido
              ? "Modifica los datos del pedido y sus productos"
              : "Crea un nuevo pedido con uniformes y/o productos"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Información del pedido */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              Información del Pedido
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cliente */}
              <div className="md:col-span-2">
                <Label>Cliente *</Label>
                <SearchTableSelect
                  data={clientes as unknown as Record<string, unknown>[]}
                  columns={[
                    { key: "documento", header: "Documento" },
                    { key: "nombre", header: "Nombre" },
                    { key: "telefono", header: "Teléfono" },
                  ]}
                  value={clienteId}
                  onChange={(val) => setClienteId(val as number)}
                  getRowId={(item) => item.documento as number}
                  getDisplayValue={(item) => item.nombre as string}
                  placeholder="Buscar cliente..."
                  title="Cliente"
                  searchKey="nombre"
                />
                {selectedCliente && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedCliente.direccion} - {selectedCliente.telefono}
                  </p>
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

              {/* Abono y Estado */}
              <div className="space-y-2">
                <Label htmlFor="abono">Abono</Label>
                <Input
                  id="abono"
                  type="number"
                  value={abono}
                  onChange={(e) => setAbono(Number(e.target.value))}
                  min={0}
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

          {/* Productos del pedido - CHANGE: Con tabs para uniformes y productos */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Items del Pedido</h3>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => handleAddDetalle("uniforme")}>
                  <Shirt className="h-4 w-4 mr-1" />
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
                <p>No hay items agregados</p>
                <p className="text-sm">Agrega uniformes o productos al pedido</p>
              </div>
            ) : (
              <div className="space-y-3">
                {detalles.map((detalle, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {detalle.tipo_producto === "uniforme" ? (
                          <Shirt className="h-4 w-4 text-blue-500" />
                        ) : (
                          <ShoppingBag className="h-4 w-4 text-green-500" />
                        )}
                        <span className="text-sm font-medium">
                          {detalle.tipo_producto === "uniforme" ? "Uniforme" : "Producto"} #{index + 1}
                        </span>
                      </div>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Selector según tipo */}
                      <div className="md:col-span-2">
                        <Label>{detalle.tipo_producto === "uniforme" ? "Uniforme" : "Producto"} *</Label>
                        {detalle.tipo_producto === "uniforme" ? (
                          <SearchTableSelect
                            data={uniformes as unknown as Record<string, unknown>[]}
                            columns={[
                              { key: "id_uniforme", header: "ID" },
                              { key: "tipo_uniforme", header: "Tipo" },
                              { key: "color", header: "Color" },
                              { key: "tipo_tela", header: "Tela" },
                            ]}
                            value={detalle.cod_producto || null}
                            onChange={(val) => {
                              const uniforme = uniformes.find((u) => u.id_uniforme === val)
                              if (uniforme) {
                                handleDetalleChange(index, "uniforme", uniforme)
                              }
                            }}
                            getRowId={(item) => item.id_uniforme as number}
                            getDisplayValue={(item) => `${item.tipo_uniforme} - ${item.color}`}
                            placeholder="Buscar uniforme..."
                            title="Uniforme"
                            searchKey="tipo_uniforme"
                          />
                        ) : (
                          <SearchTableSelect
                            data={productos as unknown as Record<string, unknown>[]}
                            columns={[
                              { key: "id_producto", header: "ID" },
                              { key: "nombre", header: "Nombre" },
                              { key: "categoria", header: "Categoría" },
                              { key: "precio", header: "Precio" },
                            ]}
                            value={detalle.cod_producto || null}
                            onChange={(val) => {
                              const producto = productos.find((p) => p.id_producto === val)
                              if (producto) {
                                handleDetalleChange(index, "producto", producto)
                              }
                            }}
                            getRowId={(item) => item.id_producto as number}
                            getDisplayValue={(item) => `${item.nombre} - $${Number(item.precio).toLocaleString()}`}
                            placeholder="Buscar producto..."
                            title="Producto"
                            searchKey="nombre"
                          />
                        )}
                      </div>

                      {/* Cantidad */}
                      <div>
                        <Label>Cantidad *</Label>
                        <Input
                          type="number"
                          value={detalle.cantidad}
                          onChange={(e) => handleDetalleChange(index, "cantidad", Number(e.target.value))}
                          min={1}
                        />
                      </div>

                      {/* Precio Unidad */}
                      <div>
                        <Label>Precio Unidad</Label>
                        <Input
                          type="number"
                          value={detalle.precio_unidad}
                          onChange={(e) => handleDetalleChange(index, "precio_unidad", Number(e.target.value))}
                          min={0}
                        />
                      </div>

                      {/* Medidas - solo para uniformes */}
                      {detalle.tipo_producto === "uniforme" && (
                        <div className="md:col-span-2">
                          <Label>Medidas</Label>
                          <Input
                            value={detalle.medidas}
                            onChange={(e) => handleDetalleChange(index, "medidas", e.target.value)}
                            placeholder="Ej: Talla M, Cintura 32..."
                          />
                        </div>
                      )}

                      {/* Observaciones */}
                      <div className={detalle.tipo_producto === "uniforme" ? "md:col-span-2" : "md:col-span-4"}>
                        <Label>Observaciones</Label>
                        <Input
                          value={detalle.observaciones}
                          onChange={(e) => handleDetalleChange(index, "observaciones", e.target.value)}
                          placeholder="Notas adicionales..."
                        />
                      </div>
                    </div>

                    {detalle.cantidad > 0 && detalle.precio_unidad > 0 && (
                      <div className="text-right text-sm">
                        Subtotal:{" "}
                        <span className="font-medium">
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
                <div className="space-y-1">
                  <span className="text-muted-foreground text-sm">{detalles.length} item(s)</span>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Shirt className="h-3 w-3 text-blue-500" />
                      {detalles.filter((d) => d.tipo_producto === "uniforme").length} uniformes
                    </span>
                    <span className="flex items-center gap-1">
                      <ShoppingBag className="h-3 w-3 text-green-500" />
                      {detalles.filter((d) => d.tipo_producto === "producto").length} productos
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total estimado</p>
                  <p className="text-2xl font-bold">${calcularTotal().toLocaleString()}</p>
                  {abono > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Saldo: ${(calcularTotal() - abono).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || !clienteId || !fechaEncargo || !fechaEntrega || detalles.length === 0}
          >
            {loading ? "Guardando..." : editingPedido ? "Actualizar Pedido" : "Crear Pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
