"use client"

import { useMemo } from "react"
import { useCrudWithRelations } from "@/hooks/use-crud-with-relations"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import { formatDate, formatCurrency } from "@/lib/utils"
import type { Factura, Pedido, Cliente } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import { Badge } from "@/components/ui/badge"

interface RelatedData {
  pedidos: Pedido[]
  clientes: Cliente[]
}

export default function FacturasPage() {
  const crud = useCrudWithRelations<Factura, RelatedData>({
    entityName: "Factura",
    api: api.facturas,
    getItemId: (item) => item.num_factura,
    relations: [
      { key: "pedidos", api: api.pedidos },
      { key: "clientes", api: api.clientes },
    ],
    primaryKey: "num_factura",
  })

  const pedidos = crud.relatedData.pedidos || []
  const clientes = crud.relatedData.clientes || []

  const pedidosWithCliente = useMemo(
    () =>
      pedidos.map((p) => ({
        ...p,
        cliente_nombre: clientes.find((c) => c.documento === p.doc_cliente)?.nombre || "N/A",
      })),
    [pedidos, clientes],
  )

  const columns: Column<Factura>[] = [
    { key: "num_factura", header: "# Factura" },
    {
      key: "fecha",
      header: "Fecha",
      render: (item) => formatDate(item.fecha),
    },
    {
      key: "total",
      header: "Total",
      render: (item) => <span className="font-medium text-success">{formatCurrency(item.total)}</span>,
    },
    { key: "num_pedido", header: "# Pedido" },
  ]

  const formFields: FormField[] = useMemo(
    () => [
      { key: "fecha", label: "Fecha", type: "date", required: true },
      { key: "total", label: "Total", type: "number", required: true },
      {
        key: "num_pedido",
        label: "Pedido",
        type: "search-select",
        required: true,
        placeholder: "Buscar pedido...",
        searchSelectConfig: {
          data: pedidosWithCliente as unknown as Record<string, unknown>[],
          columns: [
            { key: "num_pedido", header: "# Pedido" },
            { key: "cliente_nombre", header: "Cliente" },
            {
              key: "fecha_entrega",
              header: "Fecha Entrega",
              render: (item) => formatDate(item.fecha_entrega as string),
            },
            {
              key: "estado",
              header: "Estado",
              render: (item) => <Badge variant="outline">{item.estado as string}</Badge>,
            },
          ],
          getRowId: (item) => item.num_pedido as number,
          getDisplayValue: (item) => `Pedido #${item.num_pedido}`,
          title: "Pedido",
          searchKey: "num_pedido",
        },
      },
    ],
    [pedidosWithCliente],
  )

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title="Facturas"
      description="Gestiona las facturas generadas"
      columns={columns}
      formFields={formFields}
      searchKey="num_factura"
      getRowId={(item) => item.num_factura}
      formOpen={crud.formOpen}
      setFormOpen={crud.setFormOpen}
      editingItem={crud.editingItem}
      formValues={crud.formValues}
      onLoad={crud.loadData}
      onAdd={crud.handleAdd}
      onEdit={crud.handleEdit}
      onDelete={crud.handleDelete}
      onSubmit={crud.handleSubmit}
      onFormChange={crud.updateFormValue}
    />
  )
}
