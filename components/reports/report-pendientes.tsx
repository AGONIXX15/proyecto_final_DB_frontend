import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ClipboardList } from "lucide-react"
import type { Pedido, Cliente } from "@/lib/types"

interface ReportPendientesProps {
  pedidos: Pedido[]
  clientes: Cliente[]
}

export function ReportPendientes({ pedidos, clientes }: ReportPendientesProps) {
  const pedidosPendientes = pedidos
    .filter((p) => p.estado !== "Entregado")
    .sort((a, b) => new Date(a.fecha_entrega).getTime() - new Date(b.fecha_entrega).getTime())

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          Productos Pendientes por Entregar
        </CardTitle>
        <CardDescription>Ordenados por fecha de entrega (más próximos primero)</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead># Pedido</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Fecha Entrega</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Abono</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pedidosPendientes.map((pedido) => (
              <TableRow key={pedido.num_pedido}>
                <TableCell className="font-medium">{pedido.num_pedido}</TableCell>
                <TableCell>{clientes.find((c) => c.documento === pedido.doc_cliente)?.nombre}</TableCell>
                <TableCell>{pedido.fecha_entrega}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      pedido.estado === "Pendiente" ? "bg-warning/20 text-warning" : "bg-chart-1/20 text-chart-1"
                    }
                  >
                    {pedido.estado}
                  </Badge>
                </TableCell>
                <TableCell>${pedido.abono.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
