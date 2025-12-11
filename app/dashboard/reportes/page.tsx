"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Package, Users, School, DollarSign, RefreshCw, ClipboardList, Boxes, Building } from "lucide-react"
import { useReportsData } from "@/hooks/use-reports-data"

function StatsCards({
  stats,
}: { stats: { totalVentas: number; totalPedidos: number; pedidosCompletados: number; pedidosPendientes: number } }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ventas</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.totalVentas.toLocaleString("es-CO")}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pedidos</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalPedidos}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completados</CardTitle>
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.pedidosCompletados}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-600">{stats.pedidosPendientes}</div>
        </CardContent>
      </Card>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

export default function ReportesPage() {
  const { data, productosCliente, loading, loadingCliente, stats, loadProductosCliente, refresh } = useReportsData()
  const [selectedCliente, setSelectedCliente] = useState<string>("")

  const handleClienteChange = (value: string) => {
    setSelectedCliente(value)
    loadProductosCliente(Number(value))
  }

  if (loading) return <LoadingSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reportes</h1>
          <p className="text-muted-foreground">Informes y estadísticas del sistema</p>
        </div>
        <Button variant="outline" onClick={refresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualizar
        </Button>
      </div>

      <StatsCards stats={stats} />

      <Tabs defaultValue="pendientes" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="pendientes" className="gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Pendientes</span>
          </TabsTrigger>
          <TabsTrigger value="cliente" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Por Cliente</span>
          </TabsTrigger>
          <TabsTrigger value="disponibles" className="gap-2">
            <Boxes className="h-4 w-4" />
            <span className="hidden sm:inline">Disponibles</span>
          </TabsTrigger>
          <TabsTrigger value="colegios" className="gap-2">
            <School className="h-4 w-4" />
            <span className="hidden sm:inline">Colegios</span>
          </TabsTrigger>
          <TabsTrigger value="ventas" className="gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Ventas</span>
          </TabsTrigger>
        </TabsList>

        {/* Productos Pendientes */}
        <TabsContent value="pendientes">
          <Card>
            <CardHeader>
              <CardTitle>Productos Pendientes por Entregar</CardTitle>
              <CardDescription>Lista de pedidos con productos pendientes de entrega</CardDescription>
            </CardHeader>
            <CardContent>
              {!data.productosPendientes || data.productosPendientes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay productos pendientes</p>
              ) : (
                <div className="space-y-4">
                  {data.productosPendientes.map((pedido) => (
                    <Card key={pedido.num_pedido}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Pedido #{pedido.num_pedido}</CardTitle>
                          <Badge variant={pedido.estado === "Entregado" ? "default" : "secondary"}>
                            {pedido.estado}
                          </Badge>
                        </div>
                        <CardDescription>
                          Cliente: {pedido.cliente_nombre} ({pedido.cliente_documento}) | Entrega:{" "}
                          {new Date(pedido.fecha_entrega).toLocaleDateString("es-CO")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Producto</TableHead>
                              <TableHead>Tipo</TableHead>
                              <TableHead>Cantidad</TableHead>
                              <TableHead>Medidas</TableHead>
                              <TableHead className="text-right">Precio Unit.</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pedido.productos.map((prod, idx) => (
                              <TableRow key={idx}>
                                <TableCell className="font-medium">{prod.nombre}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{prod.tipo_producto}</Badge>
                                </TableCell>
                                <TableCell>{prod.cantidad}</TableCell>
                                <TableCell>{prod.medidas || "-"}</TableCell>
                                <TableCell className="text-right">
                                  ${prod.precio_unidad?.toLocaleString("es-CO") ?? 0}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Productos por Cliente */}
        <TabsContent value="cliente">
          <Card>
            <CardHeader>
              <CardTitle>Productos por Cliente</CardTitle>
              <CardDescription>Historial de productos pedidos por un cliente específico</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedCliente} onValueChange={handleClienteChange}>
                <SelectTrigger className="w-full max-w-sm">
                  <SelectValue placeholder="Seleccionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {data.clientes.map((cliente) => (
                    <SelectItem key={cliente.documento} value={String(cliente.documento)}>
                      {cliente.nombre} - {cliente.documento}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {loadingCliente ? (
                <div className="space-y-2">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : !productosCliente || productosCliente.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {selectedCliente
                    ? "No hay pedidos para este cliente"
                    : "Selecciona un cliente para ver sus productos"}
                </p>
              ) : (
                <div className="space-y-4">
                  {productosCliente.map((pedido) => (
                    <Card key={pedido.num_pedido}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Pedido #{pedido.num_pedido}</CardTitle>
                          <Badge variant={pedido.estado === "Entregado" ? "default" : "secondary"}>
                            {pedido.estado}
                          </Badge>
                        </div>
                        <CardDescription>
                          Fecha: {new Date(pedido.fecha_encargo).toLocaleDateString("es-CO")} | Entrega:{" "}
                          {new Date(pedido.fecha_entrega).toLocaleDateString("es-CO")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {!pedido.productos || pedido.productos.length === 0 ? (
                          <p className="text-muted-foreground text-sm">Sin productos</p>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Producto</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Cantidad</TableHead>
                                <TableHead>Medidas</TableHead>
                                <TableHead className="text-right">Precio Unit.</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {pedido.productos.map((prod, idx) => (
                                <TableRow key={idx}>
                                  <TableCell className="font-medium">{prod.nombre}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline">{prod.tipo_producto}</Badge>
                                  </TableCell>
                                  <TableCell>{prod.cantidad}</TableCell>
                                  <TableCell>{prod.medidas || "-"}</TableCell>
                                  <TableCell className="text-right">
                                    ${prod.precio_unidad?.toLocaleString("es-CO") ?? 0}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Productos Disponibles */}
        <TabsContent value="disponibles">
          <Card>
            <CardHeader>
              <CardTitle>Productos Disponibles</CardTitle>
              <CardDescription>Inventario de productos con existencias</CardDescription>
            </CardHeader>
            <CardContent>
              {!data.productosDisponibles || data.productosDisponibles.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay productos disponibles</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead>Talla</TableHead>
                      <TableHead>Sexo</TableHead>
                      <TableHead className="text-right">Precio</TableHead>
                      <TableHead className="text-right">Stock</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.productosDisponibles.map((prod) => (
                      <TableRow key={prod.cod_producto}>
                        <TableCell>{prod.cod_producto}</TableCell>
                        <TableCell className="font-medium">{prod.nombre}</TableCell>
                        <TableCell>{prod.categoria || "-"}</TableCell>
                        <TableCell>{prod.talla || "-"}</TableCell>
                        <TableCell>
                          {prod.sexo ? (
                            <Badge variant={prod.sexo === "M" ? "default" : "secondary"}>
                              {prod.sexo === "M" ? "M" : "F"}
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="text-right">${prod.precio?.toLocaleString("es-CO") ?? 0}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={prod.cantidad_existencia > 0 ? "default" : "destructive"}>
                            {prod.cantidad_existencia}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={prod.estado === "activo" ? "default" : "secondary"}>
                            {prod.estado || "N/A"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Colegios con Uniformes */}
        <TabsContent value="colegios">
          <Card>
            <CardHeader>
              <CardTitle>Colegios con Uniformes</CardTitle>
              <CardDescription>Lista de colegios y sus uniformes asociados</CardDescription>
            </CardHeader>
            <CardContent>
              {!data.colegiosUniformes || data.colegiosUniformes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay colegios registrados</p>
              ) : (
                <div className="space-y-4">
                  {data.colegiosUniformes.map((colegio) => (
                    <Card key={colegio.id_colegio}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          <Building className="h-5 w-5 text-muted-foreground" />
                          <CardTitle className="text-lg">{colegio.nombre_colegio}</CardTitle>
                        </div>
                        <CardDescription>
                          {colegio.direccion} | Tel: {colegio.telefono}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {!colegio.uniformes || colegio.uniformes.length === 0 ? (
                          <p className="text-muted-foreground text-sm">Sin uniformes registrados</p>
                        ) : (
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
                              {colegio.uniformes.map((uniforme) => (
                                <TableRow key={uniforme.id_uniforme}>
                                  <TableCell className="font-medium">{uniforme.tipo_uniforme}</TableCell>
                                  <TableCell>{uniforme.color || "-"}</TableCell>
                                  <TableCell>{uniforme.tipo_tela || "-"}</TableCell>
                                  <TableCell>{uniforme.bordado || "-"}</TableCell>
                                  <TableCell>{uniforme.estampado || "-"}</TableCell>
                                  <TableCell>{uniforme.detalles || "-"}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ventas por Colegio */}
        <TabsContent value="ventas">
          <Card>
            <CardHeader>
              <CardTitle>Ventas por Colegio</CardTitle>
              <CardDescription>Resumen de ventas agrupadas por colegio</CardDescription>
            </CardHeader>
            <CardContent>
              {!data.ventasColegio || data.ventasColegio.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay datos de ventas</p>
              ) : (
                <div className="space-y-4">
                  {data.ventasColegio.map((colegio) => (
                    <Card key={colegio.id_colegio}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <School className="h-5 w-5 text-muted-foreground" />
                            <CardTitle className="text-lg">{colegio.nombre_colegio}</CardTitle>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold">${colegio.total_ventas?.toLocaleString("es-CO") ?? 0}</p>
                            <p className="text-sm text-muted-foreground">{colegio.total_pedidos} pedidos</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {colegio.pedidos?.length > 0 && (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Pedido</TableHead>
                                <TableHead>Fecha Encargo</TableHead>
                                <TableHead>Fecha Entrega</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {colegio.pedidos.map((pedido) => (
                                <TableRow key={pedido.num_pedido}>
                                  <TableCell className="font-medium">#{pedido.num_pedido}</TableCell>
                                  <TableCell>{new Date(pedido.fecha_encargo).toLocaleDateString("es-CO")}</TableCell>
                                  <TableCell>{new Date(pedido.fecha_entrega).toLocaleDateString("es-CO")}</TableCell>
                                  <TableCell>
                                    <Badge variant={pedido.estado === "Entregado" ? "default" : "secondary"}>
                                      {pedido.estado}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    ${pedido.total?.toLocaleString("es-CO") ?? 0}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
