"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  mockPedidos,
  mockClientes,
  mockColegios,
  mockUniformes,
  mockDetallesPedido,
  mockFacturas,
} from "@/lib/mock-data"
import { ClipboardList, Users, School, Package, TrendingUp, FileText, AlertTriangle, DollarSign } from "lucide-react"

export default function ReportesPage() {
  const [selectedCliente, setSelectedCliente] = useState<string>("")
  const [selectedColegio, setSelectedColegio] = useState<string>("")

  // 1. Productos pendientes por entregar, ordenados por fecha
  const pedidosPendientes = mockPedidos
    .filter((p) => p.estado !== "Entregado")
    .sort((a, b) => new Date(a.fecha_entrega).getTime() - new Date(b.fecha_entrega).getTime())

  // 2. Por cliente, productos no entregados
  const pedidosClienteNoEntregados = selectedCliente
    ? mockPedidos.filter((p) => p.doc_cliente === Number(selectedCliente) && p.estado !== "Entregado")
    : []

  // 3. Existencias descontando encargados
  const getExistenciasReales = () => {
    const encargados = mockDetallesPedido.reduce(
      (acc, d) => {
        const pedido = mockPedidos.find((p) => p.num_pedido === d.num_pedido)
        if (pedido && pedido.estado !== "Entregado") {
          acc[d.cod_producto] = (acc[d.cod_producto] || 0) + d.cantidad
        }
        return acc
      },
      {} as Record<number, number>,
    )

    return mockUniformes.map((u) => ({
      ...u,
      encargados: encargados[u.id_uniforme] || 0,
      disponible: 100 - (encargados[u.id_uniforme] || 0), // Asumiendo stock base de 100
    }))
  }

  // 4. Colegios con uniformes fabricados
  const colegiosConUniformes = mockColegios.filter((c) => mockUniformes.some((u) => u.id_colegio === c.id_colegio))

  // 5. Características de uniforme por colegio
  const uniformesColegio = selectedColegio ? mockUniformes.filter((u) => u.id_colegio === Number(selectedColegio)) : []

  // 6. Total productos vendidos por colegio
  const ventasPorColegio = mockColegios.map((colegio) => {
    const uniformesColegio = mockUniformes.filter((u) => u.id_colegio === colegio.id_colegio)
    const totalVendidos = mockDetallesPedido
      .filter((d) => uniformesColegio.some((u) => u.id_uniforme === d.cod_producto))
      .filter((d) => {
        const pedido = mockPedidos.find((p) => p.num_pedido === d.num_pedido)
        return pedido?.estado === "Entregado"
      })
      .reduce((acc, d) => acc + d.cantidad, 0)
    return { ...colegio, totalVendidos }
  })

  // 7. Total de ventas
  const totalVentas = mockFacturas.reduce((acc, f) => acc + f.total, 0)
  const totalPedidos = mockPedidos.length
  const pedidosCompletados = mockPedidos.filter((p) => p.estado === "Entregado").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reportes</h1>
        <p className="text-muted-foreground">Informes y estadísticas del sistema</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Ventas</CardTitle>
            <DollarSign className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">${totalVentas.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Pedidos</CardTitle>
            <ClipboardList className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPedidos}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Entregados</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pedidosCompletados}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pendientes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{pedidosPendientes.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pendientes" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="pendientes">Pendientes</TabsTrigger>
          <TabsTrigger value="cliente">Por Cliente</TabsTrigger>
          <TabsTrigger value="existencias">Existencias</TabsTrigger>
          <TabsTrigger value="colegios">Colegios</TabsTrigger>
        </TabsList>

        {/* 1. Pedidos Pendientes */}
        <TabsContent value="pendientes">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Productos Pendientes por Entregar
              </CardTitle>
              <CardDescription>Ordenados por fecha de entrega (más próximos primero)</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead># Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fecha Entrega</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Abono</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pedidosPendientes.map((pedido) => (
                    <TableRow key={pedido.num_pedido}>
                      <TableCell className="font-medium">{pedido.num_pedido}</TableCell>
                      <TableCell>{mockClientes.find((c) => c.documento === pedido.doc_cliente)?.nombre}</TableCell>
                      <TableCell>{pedido.fecha_entrega}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            pedido.estado === "Pendiente" ? "bg-warning/20 text-warning" : "bg-chart-1/20 text-chart-1"
                          }
                        >
                          {pedido.estado}
                        </Badge>
                      </TableCell>
                      <TableCell>${pedido.abono.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. Pedidos por Cliente */}
        <TabsContent value="cliente">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Productos No Entregados por Cliente
              </CardTitle>
              <CardDescription>Selecciona un cliente para ver sus pedidos pendientes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedCliente} onValueChange={setSelectedCliente}>
                <SelectTrigger className="max-w-sm">
                  <SelectValue placeholder="Seleccionar cliente..." />
                </SelectTrigger>
                <SelectContent>
                  {mockClientes.map((cliente) => (
                    <SelectItem key={cliente.documento} value={String(cliente.documento)}>
                      {cliente.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedCliente && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead># Pedido</TableHead>
                      <TableHead>Fecha Encargo</TableHead>
                      <TableHead>Fecha Entrega</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Medidas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pedidosClienteNoEntregados.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No hay pedidos pendientes para este cliente
                        </TableCell>
                      </TableRow>
                    ) : (
                      pedidosClienteNoEntregados.map((pedido) => (
                        <TableRow key={pedido.num_pedido}>
                          <TableCell className="font-medium">{pedido.num_pedido}</TableCell>
                          <TableCell>{pedido.fecha_encargo}</TableCell>
                          <TableCell>{pedido.fecha_entrega}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-warning/20 text-warning">
                              {pedido.estado}
                            </Badge>
                          </TableCell>
                          <TableCell>{pedido.medidas}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Existencias */}
        <TabsContent value="existencias">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Existencias de Productos
              </CardTitle>
              <CardDescription>Cantidad disponible descontando productos encargados</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Colegio</TableHead>
                    <TableHead>Stock Base</TableHead>
                    <TableHead>Encargados</TableHead>
                    <TableHead>Disponible</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getExistenciasReales().map((item) => (
                    <TableRow key={item.id_uniforme}>
                      <TableCell className="font-medium">{item.tipo_uniforme}</TableCell>
                      <TableCell>{mockColegios.find((c) => c.id_colegio === item.id_colegio)?.nombre}</TableCell>
                      <TableCell>100</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.encargados}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            item.disponible < 20
                              ? "bg-destructive/20 text-destructive"
                              : item.disponible < 50
                                ? "bg-warning/20 text-warning"
                                : "bg-success/20 text-success"
                          }
                        >
                          {item.disponible}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4, 5, 6. Colegios */}
        <TabsContent value="colegios">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Colegios con uniformes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <School className="h-5 w-5" />
                  Colegios con Uniformes
                </CardTitle>
                <CardDescription>Listado de colegios que tienen uniformes fabricados</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Colegio</TableHead>
                      <TableHead>Uniformes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {colegiosConUniformes.map((colegio) => (
                      <TableRow key={colegio.id_colegio}>
                        <TableCell className="font-medium">{colegio.nombre}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {mockUniformes.filter((u) => u.id_colegio === colegio.id_colegio).length}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Ventas por colegio */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Ventas por Colegio
                </CardTitle>
                <CardDescription>Total de productos vendidos por cada colegio</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Colegio</TableHead>
                      <TableHead>Productos Vendidos</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ventasPorColegio.map((colegio) => (
                      <TableRow key={colegio.id_colegio}>
                        <TableCell className="font-medium">{colegio.nombre}</TableCell>
                        <TableCell>
                          <Badge className="bg-success/20 text-success">{colegio.totalVendidos}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Uniformes por colegio */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Características de Uniformes por Colegio
                </CardTitle>
                <CardDescription>Selecciona un colegio para ver los detalles de sus uniformes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={selectedColegio} onValueChange={setSelectedColegio}>
                  <SelectTrigger className="max-w-sm">
                    <SelectValue placeholder="Seleccionar colegio..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockColegios.map((colegio) => (
                      <SelectItem key={colegio.id_colegio} value={String(colegio.id_colegio)}>
                        {colegio.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedColegio && (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Color</TableHead>
                        <TableHead>Tela</TableHead>
                        <TableHead>Bordado</TableHead>
                        <TableHead>Estampado</TableHead>
                        <TableHead>Detalles</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uniformesColegio.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            No hay uniformes registrados para este colegio
                          </TableCell>
                        </TableRow>
                      ) : (
                        uniformesColegio.map((uniforme) => (
                          <TableRow key={uniforme.id_uniforme}>
                            <TableCell className="font-medium">{uniforme.tipo_uniforme}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{uniforme.color}</Badge>
                            </TableCell>
                            <TableCell>{uniforme.tipo_tela}</TableCell>
                            <TableCell>{uniforme.bordado}</TableCell>
                            <TableCell>{uniforme.estampado}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{uniforme.detalles}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
