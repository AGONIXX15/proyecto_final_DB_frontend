"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  mockClientes,
  mockColegios,
  mockPedidos,
  mockFacturas,
  mockProveedores,
  mockMateriasPrimas,
} from "@/lib/mock-data"

import { api } from "@/lib/api"
import { Users, School, ClipboardList, Truck, Package, TrendingUp, AlertCircle } from "lucide-react"

export default function DashboardPage() {
  const pendingOrders = mockPedidos.filter((p) => p.estado === "Pendiente").length
  const totalSales = mockFacturas.reduce((acc, f) => acc + f.total, 0)

  const stats = [
    {
      title: "Clientes",
      value: mockClientes.length,
      icon: Users,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      title: "Colegios",
      value: mockColegios.length,
      icon: School,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
    {
      title: "Pedidos Activos",
      value: pendingOrders,
      icon: ClipboardList,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
    },
    {
      title: "Proveedores",
      value: mockProveedores.length,
      icon: Truck,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
    {
      title: "Materias Primas",
      value: mockMateriasPrimas.length,
      icon: Package,
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
    },
    {
      title: "Total Ventas",
      value: `$${totalSales.toLocaleString()}`,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ]

  const recentOrders = mockPedidos.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general del sistema de gestión</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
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
        </CardContent>
      </Card>
    </div>
  )
}
