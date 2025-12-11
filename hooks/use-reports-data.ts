"use client"

import { useState, useEffect, useCallback } from "react"
import { api } from "@/lib/api"
import type {
  Cliente,
  ReporteProductosPendientes,
  ReporteProductosCliente,
  ReporteColegioUniforme,
  ReporteVentasColegio,
  ReporteTotalVentas,
} from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export interface ReportsData {
  productosPendientes: ReporteProductosPendientes[]
  colegiosUniformes: ReporteColegioUniforme[]
  ventasColegio: ReporteVentasColegio[]
  totalVentas: ReporteTotalVentas | null
  clientes: Cliente[]
}

export interface ReportsStats {
  totalVentas: number
  totalPedidos: number
  pedidosCompletados: number
  pedidosPendientes: number
}

export function useReportsData() {
  const [data, setData] = useState<ReportsData>({
    productosPendientes: [],
    colegiosUniformes: [],
    ventasColegio: [],
    totalVentas: null,
    clientes: [],
  })
  const [productosCliente, setProductosCliente] = useState<ReporteProductosCliente[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingCliente, setLoadingCliente] = useState(false)
  const { toast } = useToast()

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [productosPendientes, colegiosUniformes, ventasColegio, totalVentas, clientes] = await Promise.all([
        api.reportes.productosPendientes().catch(() => []),
        api.reportes.colegiosUniformes().catch(() => []),
        api.reportes.ventasColegio().catch(() => []),
        api.reportes.totalVentas().catch((err) => {
          console.log("[v0] Error cargando totalVentas:", err)
          return null
        }),
        api.clientes.getAll().catch(() => []),
      ])

      console.log("[v0] totalVentas recibido:", totalVentas)

      setData({
        productosPendientes: productosPendientes ?? [],
        colegiosUniformes: colegiosUniformes ?? [],
        ventasColegio: ventasColegio ?? [],
        totalVentas,
        clientes: clientes ?? [],
      })
    } catch (error) {
      toast({ title: "Error al cargar datos de reportes", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [toast])

  const loadProductosCliente = useCallback(
    async (documento: number) => {
      if (!documento) {
        setProductosCliente([])
        return
      }
      try {
        setLoadingCliente(true)
        const productos = await api.reportes.productosCliente(documento)
        setProductosCliente(productos ?? [])
      } catch (error) {
        toast({ title: "Error al cargar productos del cliente", variant: "destructive" })
        setProductosCliente([])
      } finally {
        setLoadingCliente(false)
      }
    },
    [toast],
  )

  useEffect(() => {
    loadData()
  }, [loadData])

  const stats: ReportsStats = {
    totalVentas: data.totalVentas?.total_ventas ?? 0,
    totalPedidos: data.totalVentas?.total_pedidos ?? 0,
    pedidosCompletados: data.totalVentas?.pedidos_completados ?? 0,
    pedidosPendientes: data.totalVentas?.pedidos_pendientes ?? 0,
  }

  return {
    data,
    productosCliente,
    loading,
    loadingCliente,
    stats,
    loadProductosCliente,
    refresh: loadData,
  }
}
