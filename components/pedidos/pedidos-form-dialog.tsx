"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SearchTableSelect } from "@/components/crud/search-table-select"
import { Plus, Trash2, Package, User, Calendar, DollarSign } from "lucide-react"
import type { Cliente, Uniforme, Pedido, DetallePedido } from "@/lib/types"
import { cn } from "@/lib/utils"

interface DetalleItem {
  id: string // ID temporal para el UI
  cod_producto: number
  cantidad: number
  medidas: string
  observaciones: string
  precio: number
}

interface PedidoFormData {
  doc_cliente: number
  fecha_encargo: string
  fecha_entrega: string
  abono: number
  estado: string
  medidas: string
}

interface PedidoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clientes: Cliente[]
  uniformes: Uniforme[]
  editingPedido?: Pedido | null
  existingDetalles?: DetallePedido[]
  onSubmit: (pedido: PedidoFormData, detalles: Omit<DetalleItem, "id">[]) => Promise<void>
}

const estadoOptions = [
  { value: "Pendiente", label: "Pendiente" },
  { value: "En Proceso", label: "En Proceso" },
  { value: "Completado", label: "Completado" },
  { value: "Entregado", label: "Entregado" },
]

export function PedidoFormDialog({
  open,
  onOpenChange,
  clientes,
  uniformes,
  editingPedido,
  existingDetalles = [],
  onSubmit,
}: PedidoFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pedidoData, setPedidoData] = useState<PedidoFormData>({
    doc_cliente: 0,
    fecha_encargo: new Date().toISOString().split("T")[0],
    fecha_entrega: "",
    abono: 0,
    estado: "Pendiente",
    medidas: "",
  })
  const [detalles, setDetalles] = useState<DetalleItem[]>([])

  // Reset form when dialog opens/closes or editing changes
  useEffect(() => {
    if (open) {
      if (editingPedido) {
        setPedidoData({
          doc_cliente: editingPedido.doc_cliente,
          fecha_encargo: editingPedido.fecha_encargo?.split("T")[0] || "",
          fecha_entrega: editingPedido.fecha_entrega?.split("T")[0] || "",
          abono: editingPedido.abono,
          estado: editingPedido.estado,
          medidas: editingPedido.medidas,
        })
        setDetalles(
          existingDetalles.map((d, idx) => ({
            id: `existing-${idx}`,
            cod_producto: d.cod_producto,
            cantidad: d.cantidad,
            medidas: d.medidas || "",
            observaciones: d.observaciones || "",
            precio: 0,
          })),
        )
      } else {
        setPedidoData({
          doc_cliente: 0,
          fecha_encargo: new Date().toISOString().split("T")[0],
          fecha_entrega: "",
          abono: 0,
          estado: "Pendiente",
          medidas: "",
        })
        setDetalles([])
      }
    }
  }, [open, editingPedido, existingDetalles])

  const selectedCliente = useMemo(
    () => clientes.find((c) => c.documento === pedidoData.doc_cliente),
    [clientes, pedidoData.doc_cliente],
  )

  const handleAddDetalle = () => {
    setDetalles((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        cod_producto: 0,
        cantidad: 1,
        medidas: "",
        observaciones: "",
        precio: 0,
      },
    ])
  }

  const handleRemoveDetalle = (id: string) => {
    setDetalles((prev) => prev.filter((d) => d.id !== id))
  }

  const handleDetalleChange = (id: string, field: keyof DetalleItem, value: unknown) => {
    setDetalles((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)))
  }

  const getUniformeInfo = (codProducto: number) => {
    return uniformes.find((u) => u.id_uniforme === codProducto)
  }

  const handleSubmit = async () => {
    if (!pedidoData.doc_cliente || detalles.length === 0) return

    setIsSubmitting(true)
    try {
      const detallesData = detalles.filter((d) => d.cod_producto > 0).map(({ id, ...rest }) => rest)
      await onSubmit(pedidoData, detallesData)
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isValid = pedidoData.doc_cliente > 0 && detalles.some((d) => d.cod_producto > 0 && d.cantidad > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl">{editingPedido ? "Editar Pedido" : "Nuevo Pedido"}</DialogTitle>
          <DialogDescription>
            {editingPedido
              ? "Modifica los datos del pedido y sus productos"
              : "Completa los datos del pedido y agrega los productos"}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-180px)]">
          <div className="px-6 space-y-6">
            {/* Sección: Datos del Cliente */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <User className="w-4 h-4" />
                Información del Cliente
              </div>

              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Cliente</Label>
                  <SearchTableSelect
                    value={pedidoData.doc_cliente || null}
                    onChange={(val) => setPedidoData((p) => ({ ...p, doc_cliente: val as number }))}
                    data={clientes as unknown as Record<string, unknown>[]}
                    columns={[
                      { key: "documento", header: "Documento" },
                      { key: "nombre", header: "Nombre" },
                      { key: "telefono", header: "Teléfono" },
                    ]}
                    getRowId={(item) => item.documento as number}
                    getDisplayValue={(item) => item.nombre as string}
                    title="Cliente"
                    searchKey="nombre"
                    placeholder="Buscar cliente..."
                  />
                  {selectedCliente && (
                    <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 mt-2">
                      <p>
                        <span className="font-medium">Dirección:</span> {selectedCliente.direccion}
                      </p>
                      <p>
                        <span className="font-medium">Teléfono:</span> {selectedCliente.telefono}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <Separator />

            {/* Sección: Datos del Pedido */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Datos del Pedido
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fecha_encargo">Fecha de Encargo</Label>
                  <Input
                    id="fecha_encargo"
                    type="date"
                    value={pedidoData.fecha_encargo}
                    onChange={(e) => setPedidoData((p) => ({ ...p, fecha_encargo: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fecha_entrega">Fecha de Entrega</Label>
                  <Input
                    id="fecha_entrega"
                    type="date"
                    value={pedidoData.fecha_entrega}
                    onChange={(e) => setPedidoData((p) => ({ ...p, fecha_entrega: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="abono">Abono</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="abono"
                      type="number"
                      min={0}
                      className="pl-9"
                      value={pedidoData.abono}
                      onChange={(e) => setPedidoData((p) => ({ ...p, abono: Number(e.target.value) }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estado">Estado</Label>
                  <Select
                    value={pedidoData.estado}
                    onValueChange={(val) => setPedidoData((p) => ({ ...p, estado: val }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {estadoOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="medidas">Medidas Generales</Label>
                  <Input
                    id="medidas"
                    placeholder="Ej: Talla M, Largo 80cm..."
                    value={pedidoData.medidas}
                    onChange={(e) => setPedidoData((p) => ({ ...p, medidas: e.target.value }))}
                  />
                </div>
              </div>
            </section>

            <Separator />

            {/* Sección: Productos */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Package className="w-4 h-4" />
                  Productos del Pedido
                  {detalles.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {detalles.length} {detalles.length === 1 ? "producto" : "productos"}
                    </Badge>
                  )}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={handleAddDetalle}>
                  <Plus className="w-4 h-4 mr-1" />
                  Agregar Producto
                </Button>
              </div>

              {detalles.length === 0 ? (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Package className="w-10 h-10 mx-auto text-muted-foreground/50" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    No hay productos agregados. Haz clic en "Agregar Producto" para comenzar.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {detalles.map((detalle, index) => {
                    const uniforme = getUniformeInfo(detalle.cod_producto)
                    return (
                      <div
                        key={detalle.id}
                        className={cn(
                          "border rounded-lg p-4 space-y-3 transition-colors",
                          detalle.cod_producto > 0 ? "bg-card" : "bg-muted/30 border-dashed",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Producto #{index + 1}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleRemoveDetalle(detalle.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2 md:col-span-2">
                            <Label>Uniforme</Label>
                            <SearchTableSelect
                              value={detalle.cod_producto || null}
                              onChange={(val) => handleDetalleChange(detalle.id, "cod_producto", val as number)}
                              data={uniformes as unknown as Record<string, unknown>[]}
                              columns={[
                                { key: "id_uniforme", header: "ID" },
                                { key: "tipo_uniforme", header: "Tipo" },
                                { key: "color", header: "Color" },
                                { key: "tipo_tela", header: "Tela" },
                              ]}
                              getRowId={(item) => item.id_uniforme as number}
                              getDisplayValue={(item) => `${item.tipo_uniforme} - ${item.color}`}
                              title="Uniforme"
                              searchKey="tipo_uniforme"
                              placeholder="Buscar uniforme..."
                            />
                            {uniforme && (
                              <div className="flex flex-wrap gap-2 mt-1">
                                <Badge variant="outline">{uniforme.tipo_tela}</Badge>
                                {uniforme.bordado && <Badge variant="outline">Bordado: {uniforme.bordado}</Badge>}
                                {uniforme.estampado && <Badge variant="outline">Estampado: {uniforme.estampado}</Badge>}
                              </div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label>Cantidad</Label>
                            <Input
                              type="number"
                              min={1}
                              value={detalle.cantidad}
                              onChange={(e) => handleDetalleChange(detalle.id, "cantidad", Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Precio Unitario</Label>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                type="number"
                                min={0}
                                className="pl-9"
                                value={detalle.precio}
                                onChange={(e) => handleDetalleChange(detalle.id, "precio", Number(e.target.value))}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>Medidas</Label>
                            <Input
                              placeholder="Ej: Talla S"
                              value={detalle.medidas}
                              onChange={(e) => handleDetalleChange(detalle.id, "medidas", e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Observaciones</Label>
                            <Input
                              placeholder="Notas adicionales..."
                              value={detalle.observaciones}
                              onChange={(e) => handleDetalleChange(detalle.id, "observaciones", e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isSubmitting}>
            {isSubmitting ? "Guardando..." : editingPedido ? "Guardar Cambios" : "Crear Pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
