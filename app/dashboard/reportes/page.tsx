"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LoadingState } from "@/components/crud/loading-state"
import { StatsCards } from "@/components/reports/stats-cards"
import { ReportPendientes } from "@/components/reports/report-pendientes"
import { ReportCliente } from "@/components/reports/report-cliente"
import { ReportExistencias } from "@/components/reports/report-existencias"
import { ReportColegios } from "@/components/reports/report-colegios"
import { useReportsData } from "@/hooks/use-reports-data"

export default function ReportesPage() {
  const { data, loading, stats } = useReportsData()
  const [selectedCliente, setSelectedCliente] = useState<string>("")
  const [selectedColegio, setSelectedColegio] = useState<string>("")

  if (loading) return <LoadingState />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reportes</h1>
        <p className="text-muted-foreground">Informes y estadísticas del sistema</p>
      </div>

      <StatsCards {...stats} />

      <Tabs defaultValue="pendientes" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="pendientes">Pendientes</TabsTrigger>
          <TabsTrigger value="cliente">Por Cliente</TabsTrigger>
          <TabsTrigger value="existencias">Existencias</TabsTrigger>
          <TabsTrigger value="colegios">Colegios</TabsTrigger>
        </TabsList>

        <TabsContent value="pendientes">
          <ReportPendientes pedidos={data.pedidos} clientes={data.clientes} />
        </TabsContent>

        <TabsContent value="cliente">
          <ReportCliente
            pedidos={data.pedidos}
            clientes={data.clientes}
            selectedCliente={selectedCliente}
            onClienteChange={setSelectedCliente}
          />
        </TabsContent>

        <TabsContent value="existencias">
          <ReportExistencias
            uniformes={data.uniformes}
            colegios={data.colegios}
            pedidos={data.pedidos}
            detalles={data.detalles}
          />
        </TabsContent>

        <TabsContent value="colegios">
          <ReportColegios
            colegios={data.colegios}
            uniformes={data.uniformes}
            pedidos={data.pedidos}
            detalles={data.detalles}
            selectedColegio={selectedColegio}
            onColegioChange={setSelectedColegio}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
