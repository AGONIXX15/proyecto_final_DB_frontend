import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Package } from "lucide-react"
import type { Uniforme, Colegio, Pedido, DetallePedido } from "@/lib/types"

interface ReportExistenciasProps {
  uniformes: Uniforme[]
  colegios: Colegio[]
  pedidos: Pedido[]
  detalles: DetallePedido[]
}

export function ReportExistencias({ uniformes, colegios, pedidos, detalles }: ReportExistenciasProps) {
  const getExistenciasReales = () => {
    const encargados = detalles.reduce(
      (acc, d) => {
        const pedido = pedidos.find((p) => p.num_pedido === d.num_pedido)
        if (pedido && pedido.estado !== "Entregado") {
          acc[d.cod_producto] = (acc[d.cod_producto] || 0) + d.cantidad
        }
        return acc
      },
      {} as Record<number, number>,
    )

    return uniformes.map((u) => ({
      ...u,
      encargados: encargados[u.id_uniforme] || 0,
      disponible: 100 - (encargados[u.id_uniforme] || 0),
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Existencias de Productos
        </CardTitle>
        <CardDescription>Cantidad disponible descontando productos encargados</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead>Colegio</TableHead>
              <TableHead>Stock Base</TableHead>
              <TableHead>Encargados</TableHead>
              <TableHead>Disponible</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getExistenciasReales().map((item) => (
              <TableRow key={item.id_uniforme}>
                <TableCell className="font-medium">{item.tipo_uniforme}</TableCell>
                <TableCell>{colegios.find((c) => c.id_colegio === item.id_colegio)?.nombre}</TableCell>
                <TableCell>100</TableCell>
                <TableCell>
                  <Badge variant="secondary">{item.encargados}</Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      item.disponible < 20
                        ? "bg-destructive/20 text-destructive"
                        : item.disponible < 50
                          ? "bg-warning/20 text-warning"
                          : "bg-success/20 text-success"
                    }
                  >
                    {item.disponible}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
