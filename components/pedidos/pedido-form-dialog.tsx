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
import { Plus, Trash2, Package, Search } from "lucide-react"
import type { Cliente, Uniforme, Producto, DetallePedido, Pedido } from "@/lib/types"

interface DetalleItem {
  cod_producto: number
  tipo_producto: "uniforme" | "producto"
  cantidad: number
  medidas: string
  observaciones: string
  precio_unidad: number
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
  editingPedido?: Pedido | null
  editingDetalles?: DetallePedido[]
}

const handleNumericInput = (value: string): string => {
  // Permitir solo números y un punto decimal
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

  // Reset form when dialog opens/closes or editing item changes
  useEffect(() => {
    if (open) {
      if (editingPedido) {
        setClienteId(editingPedido.doc_cliente)
        setFechaEncargo(editingPedido.fecha_encargo)
        setFechaEntrega(editingPedido.fecha_entrega)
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
                  : productos.find((p) => p.id_producto === d.cod_producto),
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
    const detalle = newDetalles[index]

    if (field === "item") {
      if (detalle.tipo_producto === "uniforme") {
        const uniforme = value as Uniforme
        newDetalles[index] = {
          ...detalle,
          cod_producto: uniforme.id_uniforme,
          item: uniforme,
        }
      } else {
        const producto = value as Producto
        newDetalles[index] = {
          ...detalle,
          cod_producto: producto.id_producto,
          precio_unidad: producto.precio,
          item: producto,
        }
      }
    } else {
      newDetalles[index] = {
        ...detalle,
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

  const abonoNumerico = Number.parseFloat(abono) || 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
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
                  <Plus className="h-4 w-4 mr-1" />
                  Uniforme
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => handleAddDetalle("producto")}>
                  <Plus className="h-4 w-4 mr-1" />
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
              <div className="space-y-3">
                {detalles.map((detalle, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium flex items-center gap-2">
                        {detalle.tipo_producto === "uniforme" ? (
                          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">Uniforme</span>
                        ) : (
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">Producto</span>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Selección de item según tipo */}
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
                                handleDetalleChange(index, "item", uniforme)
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
                                handleDetalleChange(index, "item", producto)
                              }
                            }}
                            getRowId={(item) => item.id_producto as number}
                            getDisplayValue={(item) => `${item.nombre} - $${item.precio}`}
                            placeholder="Buscar producto..."
                            title="Producto"
                            searchKey="nombre"
                          />
                        )}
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
                        <Label>Precio Unidad</Label>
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

                      {/* Medidas */}
                      <div className="md:col-span-2">
                        <Label>Medidas</Label>
                        <Input
                          value={detalle.medidas}
                          onChange={(e) => handleDetalleChange(index, "medidas", e.target.value)}
                          placeholder="Ej: Talla M, Cintura 32..."
                        />
                      </div>

                      {/* Observaciones */}
                      <div className="md:col-span-2">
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
                <div>
                  <span className="text-muted-foreground">{detalles.length} item(s)</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total estimado</p>
                  <p className="text-2xl font-bold">${calcularTotal().toLocaleString()}</p>
                  {abonoNumerico > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Saldo: ${(calcularTotal() - abonoNumerico).toLocaleString()}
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
