"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import type { Cliente, Colegio, Pedido, Factura, Proveedor, MateriaPrima } from "@/lib/types"
import { Users, School, ClipboardList, Truck, Package, TrendingUp, AlertCircle } from "lucide-react"

interface DashboardStats {
  clientes: number
  colegios: number
  pedidosPendientes: number
  proveedores: number
  materiasPrimas: number
  totalVentas: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true)
        setError(null)

        const [clientes, colegios, pedidos, facturas, proveedores, materiasPrimas] = await Promise.all([
          api.clientes.getAll().catch(() => [] as Cliente[]),
          api.colegios.getAll().catch(() => [] as Colegio[]),
          api.pedidos.getAll().catch(() => [] as Pedido[]),
          api.facturas.getAll().catch(() => [] as Factura[]),
          api.proveedores.getAll().catch(() => [] as Proveedor[]),
          api.materiasPrimas.getAll().catch(() => [] as MateriaPrima[]),
        ])

        const pedidosPendientes = pedidos.filter((p) => p.estado === "Pendiente").length
        const totalVentas = facturas.reduce((acc, f) => acc + (f.total || 0), 0)

        setStats({
          clientes: clientes.length,
          colegios: colegios.length,
          pedidosPendientes,
          proveedores: proveedores.length,
          materiasPrimas: materiasPrimas.length,
          totalVentas,
        })

        // Ordenar por num_pedido descendente y tomar los 5 más recientes
        const sortedOrders = [...pedidos].sort((a, b) => b.num_pedido - a.num_pedido).slice(0, 5)
        setRecentOrders(sortedOrders)
      } catch (err) {
        setError("Error al cargar los datos del dashboard")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const statsConfig = [
    {
      title: "Clientes",
      value: stats?.clientes ?? 0,
      icon: Users,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      title: "Colegios",
      value: stats?.colegios ?? 0,
      icon: School,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
    {
      title: "Pedidos Pendientes",
      value: stats?.pedidosPendientes ?? 0,
      icon: ClipboardList,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
    },
    {
      title: "Proveedores",
      value: stats?.proveedores ?? 0,
      icon: Truck,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
    {
      title: "Materias Primas",
      value: stats?.materiasPrimas ?? 0,
      icon: Package,
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
    },
    {
      title: "Total Ventas",
      value: `$${(stats?.totalVentas ?? 0).toLocaleString()}`,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general del sistema de gestión</p>
      </div>

      {error && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statsConfig.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{stat.value}</div>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5" />
            Pedidos Recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No hay pedidos recientes</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.num_pedido} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-1">
                    <p className="font-medium">Pedido #{order.num_pedido}</p>
                    <p className="text-sm text-muted-foreground">Cliente: {order.doc_cliente}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        order.estado === "Pendiente"
                          ? "bg-warning/20 text-warning"
                          : order.estado === "En Proceso"
                            ? "bg-chart-1/20 text-chart-1"
                            : order.estado === "Completado"
                              ? "bg-success/20 text-success"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {order.estado === "Pendiente" && <AlertCircle className="h-3 w-3" />}
                      {order.estado}
                    </span>
                    <p className="text-sm text-muted-foreground">Entrega: {order.fecha_entrega}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
