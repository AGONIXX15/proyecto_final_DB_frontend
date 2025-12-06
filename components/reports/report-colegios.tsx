"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { School, TrendingUp, FileText } from "lucide-react"
import type { Colegio, Uniforme, Pedido, DetallePedido } from "@/lib/types"

interface ReportColegiosProps {
  colegios: Colegio[]
  uniformes: Uniforme[]
  pedidos: Pedido[]
  detalles: DetallePedido[]
  selectedColegio: string
  onColegioChange: (value: string) => void
}

export function ReportColegios({
  colegios,
  uniformes,
  pedidos,
  detalles,
  selectedColegio,
  onColegioChange,
}: ReportColegiosProps) {
  const colegiosConUniformes = colegios.filter((c) => uniformes.some((u) => u.id_colegio === c.id_colegio))

  const uniformesColegio = selectedColegio ? uniformes.filter((u) => u.id_colegio === Number(selectedColegio)) : []

  const ventasPorColegio = colegios.map((colegio) => {
    const uniformesColegio = uniformes.filter((u) => u.id_colegio === colegio.id_colegio)
    const totalVendidos = detalles
      .filter((d) => uniformesColegio.some((u) => u.id_uniforme === d.cod_producto))
      .filter((d) => {
        const pedido = pedidos.find((p) => p.num_pedido === d.num_pedido)
        return pedido?.estado === "Entregado"
      })
      .reduce((acc, d) => acc + d.cantidad, 0)
    return { ...colegio, totalVendidos }
  })

  return (
    <div className="grid gap-4 lg:grid-cols-2">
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
                      {uniformes.filter((u) => u.id_colegio === colegio.id_colegio).length}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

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

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Características de Uniformes por Colegio
          </CardTitle>
          <CardDescription>Selecciona un colegio para ver los detalles de sus uniformes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedColegio} onValueChange={onColegioChange}>
            <SelectTrigger className="max-w-sm">
              <SelectValue placeholder="Seleccionar colegio..." />
            </SelectTrigger>
            <SelectContent>
              {colegios.map((colegio) => (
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
  )
}
