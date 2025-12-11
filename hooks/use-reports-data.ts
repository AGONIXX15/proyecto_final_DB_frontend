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
  Pedido,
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
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingCliente, setLoadingCliente] = useState(false)
  const { toast } = useToast()

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [productosPendientes, colegiosUniformes, ventasColegio, totalVentas, clientes, pedidosData] =
        await Promise.all([
          api.reportes.productosPendientes().catch((err) => {
            console.log("[v0] Error productosPendientes:", err)
            return []
          }),
          api.reportes.colegiosUniformes().catch((err) => {
            console.log("[v0] Error colegiosUniformes:", err)
            return []
          }),
          api.reportes.ventasColegio().catch((err) => {
            console.log("[v0] Error ventasColegio:", err)
            return []
          }),
          api.reportes.totalVentas().catch((err) => {
            console.log("[v0] Error totalVentas:", err)
            return null
          }),
          api.clientes.getAll().catch(() => []),
          api.pedidos.getAll().catch(() => []),
        ])

      console.log("[v0] productosPendientes:", productosPendientes)
      console.log("[v0] colegiosUniformes:", colegiosUniformes)
      console.log("[v0] ventasColegio:", ventasColegio)
      console.log("[v0] totalVentas:", totalVentas)

      setData({
        productosPendientes: productosPendientes ?? [],
        colegiosUniformes: colegiosUniformes ?? [],
        ventasColegio: ventasColegio ?? [],
        totalVentas,
        clientes: clientes ?? [],
      })
      setPedidos(pedidosData ?? [])
    } catch (error) {
      console.log("[v0] Error general:", error)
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
        console.log("[v0] productosCliente:", productos)
        setProductosCliente(productos ?? [])
      } catch (error) {
        console.log("[v0] Error productosCliente:", error)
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

  const pedidosCompletados = pedidos.filter((p) => p.estado === "Entregado").length
  const pedidosPendientes = pedidos.filter((p) => p.estado === "Pendiente").length

  const stats: ReportsStats = {
    totalVentas: data.totalVentas?.total ?? 0,
    totalPedidos: pedidos.length,
    pedidosCompletados,
    pedidosPendientes,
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
