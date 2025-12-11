"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Package, Users, School, DollarSign, RefreshCw, ClipboardList, Building, Search } from "lucide-react"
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
  const [clienteSearch, setClienteSearch] = useState("")
  const [selectedClienteDoc, setSelectedClienteDoc] = useState<number | null>(null)

  const filteredClientes = data.clientes.filter(
    (c) =>
      c.nombre.toLowerCase().includes(clienteSearch.toLowerCase()) || c.documento.toString().includes(clienteSearch),
  )

  const selectedCliente = data.clientes.find((c) => c.documento === selectedClienteDoc)

  const handleSelectCliente = (documento: number) => {
    setSelectedClienteDoc(documento)
    setClienteSearch("")
    loadProductosCliente(documento)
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
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="pendientes" className="gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Pendientes</span>
          </TabsTrigger>
          <TabsTrigger value="cliente" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Por Cliente</span>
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
                    <Card key={pedido.num_pedido} className="border-l-4 border-l-primary">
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

        <TabsContent value="cliente">
          <Card>
            <CardHeader>
              <CardTitle>Productos por Cliente</CardTitle>
              <CardDescription>Historial de pedidos y productos por cliente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Buscador mejorado */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar cliente por nombre o documento..."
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
                      filteredClientes.slice(0, 8).map((cliente) => (
                        <button
                          key={cliente.documento}
                          type="button"
                          className="w-full p-3 text-left hover:bg-muted/50 transition-colors border-b last:border-b-0"
                          onClick={() => handleSelectCliente(cliente.documento)}
                        >
                          <p className="font-medium">{cliente.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            Documento: {cliente.documento} | Tel: {cliente.telefono}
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
                        Documento: {selectedCliente.documento} | Tel: {selectedCliente.telefono}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedClienteDoc(null)
                        setClienteSearch("")
                      }}
                    >
                      Cambiar
                    </Button>
                  </div>
                )}
              </div>

              {loadingCliente ? (
                <div className="space-y-2">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : !productosCliente || productosCliente.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {selectedClienteDoc
                    ? "No hay pedidos para este cliente"
                    : "Busca y selecciona un cliente para ver sus pedidos"}
                </p>
              ) : (
                <div className="space-y-4">
                  {productosCliente.map((pedido, index) => (
                    <Card key={pedido.num_pedido ?? `pedido-${index}`} className="border-l-4 border-l-primary">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Pedido #{pedido.num_pedido}
                          </CardTitle>
                          <Badge variant={pedido.estado === "Entregado" ? "default" : "secondary"}>
                            {pedido.estado}
                          </Badge>
                        </div>
                        <CardDescription className="flex flex-wrap gap-x-4 gap-y-1">
                          <span>Encargo: {new Date(pedido.fecha_encargo).toLocaleDateString("es-CO")}</span>
                          <span>Entrega: {new Date(pedido.fecha_entrega).toLocaleDateString("es-CO")}</span>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {!pedido.productos || pedido.productos.length === 0 ? (
                          <p className="text-muted-foreground text-sm">Sin productos en este pedido</p>
                        ) : (
                          <div className="space-y-3">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Producto</TableHead>
                                  <TableHead>Tipo</TableHead>
                                  <TableHead className="text-center">Cantidad</TableHead>
                                  <TableHead>Talla/Medidas</TableHead>
                                  <TableHead className="text-right">Precio Unit.</TableHead>
                                  <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {pedido.productos.map((prod, idx) => (
                                  <TableRow key={idx}>
                                    <TableCell className="font-medium">{prod.nombre}</TableCell>
                                    <TableCell>
                                      <Badge variant={prod.tipo_producto === "uniforme" ? "default" : "secondary"}>
                                        {prod.tipo_producto}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-center">{prod.cantidad}</TableCell>
                                    <TableCell>{prod.medidas || "-"}</TableCell>
                                    <TableCell className="text-right">
                                      ${prod.precio_unidad?.toLocaleString("es-CO") ?? 0}
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                      ${((prod.precio_unidad ?? 0) * prod.cantidad).toLocaleString("es-CO")}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            <div className="flex justify-end pt-2 border-t">
                              <p className="text-lg font-bold">
                                Total: $
                                {pedido.productos
                                  .reduce((sum, p) => sum + (p.precio_unidad ?? 0) * p.cantidad, 0)
                                  .toLocaleString("es-CO")}
                              </p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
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
                  {data.ventasColegio.map((colegio) => {
                    const totalCalculado = colegio.pedidos?.reduce((sum, p) => sum + (p.total ?? 0), 0) ?? 0
                    const totalPedidos = colegio.pedidos?.length ?? 0

                    return (
                      <Card key={colegio.id_colegio}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <School className="h-5 w-5 text-muted-foreground" />
                              <CardTitle className="text-lg">{colegio.nombre_colegio}</CardTitle>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold">${totalCalculado.toLocaleString("es-CO")}</p>
                              <p className="text-sm text-muted-foreground">{totalPedidos} pedidos</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {!colegio.pedidos || colegio.pedidos.length === 0 ? (
                            <p className="text-muted-foreground text-sm">Sin pedidos registrados</p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>N° Pedido</TableHead>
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
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
