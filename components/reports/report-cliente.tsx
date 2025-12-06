"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Users } from "lucide-react"
import type { Pedido, Cliente } from "@/lib/types"

interface ReportClienteProps {
  pedidos: Pedido[]
  clientes: Cliente[]
  selectedCliente: string
  onClienteChange: (value: string) => void
}

export function ReportCliente({ pedidos, clientes, selectedCliente, onClienteChange }: ReportClienteProps) {
  const pedidosClienteNoEntregados = selectedCliente
    ? pedidos.filter((p) => p.doc_cliente === Number(selectedCliente) && p.estado !== "Entregado")
    : []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Productos No Entregados por Cliente
        </CardTitle>
        <CardDescription>Selecciona un cliente para ver sus pedidos pendientes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={selectedCliente} onValueChange={onClienteChange}>
          <SelectTrigger className="max-w-sm">
            <SelectValue placeholder="Seleccionar cliente..." />
          </SelectTrigger>
          <SelectContent>
            {clientes.map((cliente) => (
              <SelectItem key={cliente.documento} value={String(cliente.documento)}>
                {cliente.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedCliente && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead># Pedido</TableHead>
                <TableHead>Fecha Encargo</TableHead>
                <TableHead>Fecha Entrega</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Medidas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidosClienteNoEntregados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No hay pedidos pendientes para este cliente
                  </TableCell>
                </TableRow>
              ) : (
                pedidosClienteNoEntregados.map((pedido) => (
                  <TableRow key={pedido.num_pedido}>
                    <TableCell className="font-medium">{pedido.num_pedido}</TableCell>
                    <TableCell>{pedido.fecha_encargo}</TableCell>
                    <TableCell>{pedido.fecha_entrega}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-warning/20 text-warning">
                        {pedido.estado}
                      </Badge>
                    </TableCell>
                    <TableCell>{pedido.medidas}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
