"use client"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import type { Pedido, Cliente, Colegio, Uniforme, DetallePedido, Factura } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export interface ReportsData {
  pedidos: Pedido[]
  clientes: Cliente[]
  colegios: Colegio[]
  uniformes: Uniforme[]
  detalles: DetallePedido[]
  facturas: Factura[]
}

export function useReportsData() {
  const [data, setData] = useState<ReportsData>({
    pedidos: [],
    clientes: [],
    colegios: [],
    uniformes: [],
    detalles: [],
    facturas: [],
  })
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pedidos, clientes, colegios, uniformes, detalles, facturas] = await Promise.all([
          api.pedidos.getAll(),
          api.clientes.getAll(),
          api.colegios.getAll(),
          api.uniformes.getAll(),
          api.detallesPedido.getAll(),
          api.facturas.getAll(),
        ])
        setData({ pedidos, clientes, colegios, uniformes, detalles, facturas })
      } catch (error) {
        toast({ title: "Error al cargar datos de reportes", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const stats = {
    totalVentas: data.facturas.reduce((acc, f) => acc + f.total, 0),
    totalPedidos: data.pedidos.length,
    pedidosCompletados: data.pedidos.filter((p) => p.estado === "Entregado").length,
    pedidosPendientes: data.pedidos.filter((p) => p.estado !== "Entregado").length,
  }

  return { data, loading, stats }
}
