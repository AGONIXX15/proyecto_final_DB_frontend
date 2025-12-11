"use client"

import { useState, useEffect, useCallback } from "react"
import { api } from "@/lib/api"
import type {
  Cliente,
  ReporteProductosPendientes,
  ReporteProductosCliente,
  ReporteProductosDisponibles,
  ReporteColegioUniforme,
  ReporteVentasColegio,
  ReporteTotalVentas,
} from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export interface ReportsData {
  productosPendientes: ReporteProductosPendientes[]
  productosDisponibles: ReporteProductosDisponibles[]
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
    productosDisponibles: [],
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
      const [productosPendientes, productosDisponibles, colegiosUniformes, ventasColegio, totalVentas, clientes] =
        await Promise.all([
          api.reportes.productosPendientes().catch(() => []),
          api.reportes.productosDisponibles().catch(() => []),
          api.reportes.colegiosUniformes().catch(() => []),
          api.reportes.ventasColegio().catch(() => []),
          api.reportes.totalVentas().catch(() => null),
          api.clientes.getAll().catch(() => []),
        ])
      setData({
        productosPendientes: productosPendientes ?? [],
        productosDisponibles: productosDisponibles ?? [],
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
