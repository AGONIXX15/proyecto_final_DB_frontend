"use client"

import { useMemo } from "react"
import { useCrudWithRelations } from "@/hooks/use-crud-with-relations"
import { CrudPage } from "@/components/crud/crud-page"
import { api } from "@/lib/api"
import type { Pedido, Cliente } from "@/lib/types"
import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import { Badge } from "@/components/ui/badge"

interface RelatedData {
  clientes: Cliente[]
}

const statusColors: Record<string, string> = {
  Pendiente: "bg-warning/20 text-warning border-warning/30",
  "En Proceso": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Completado: "bg-success/20 text-success border-success/30",
  Entregado: "bg-muted text-muted-foreground border-muted",
}

export default function PedidosPage() {
  const crud = useCrudWithRelations<Pedido, RelatedData>({
    entityName: "Pedido",
    api: api.pedidos,
    getItemId: (item) => item.num_pedido,
    relations: [{ key: "clientes", api: api.clientes }],
  })

  const clientes = crud.relatedData.clientes || []

  const columns: Column<Pedido>[] = useMemo(
    () => [
      { key: "num_pedido", header: "# Pedido" },
      {
        key: "doc_cliente",
        header: "Cliente",
        render: (item) => clientes.find((c) => c.documento === item.doc_cliente)?.nombre || item.doc_cliente,
      },
      { key: "fecha_encargo", header: "Fecha Encargo" },
      { key: "fecha_entrega", header: "Fecha Entrega" },
      {
        key: "abono",
        header: "Abono",
        render: (item) => `$${item.abono.toLocaleString()}`,
      },
      {
        key: "estado",
        header: "Estado",
        render: (item) => (
          <Badge variant="outline" className={statusColors[item.estado] || ""}>
            {item.estado}
          </Badge>
        ),
      },
    ],
    [clientes],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "fecha_encargo", label: "Fecha de Encargo", type: "date", required: true },
      { key: "fecha_entrega", label: "Fecha de Entrega", type: "date", required: true },
      { key: "abono", label: "Abono", type: "number", required: true },
      {
        key: "estado",
        label: "Estado",
        type: "select",
        required: true,
        options: [
          { value: "Pendiente", label: "Pendiente" },
          { value: "En Proceso", label: "En Proceso" },
          { value: "Completado", label: "Completado" },
          { value: "Entregado", label: "Entregado" },
        ],
      },
      { key: "medidas", label: "Medidas", type: "text", required: true },
      {
        key: "doc_cliente",
        label: "Cliente",
        type: "search-select",
        required: true,
        placeholder: "Buscar cliente...",
        searchSelectConfig: {
          data: clientes as unknown as Record<string, unknown>[],
          columns: [
            { key: "documento", header: "Documento" },
            { key: "nombre", header: "Nombre" },
            { key: "telefono", header: "Teléfono" },
            { key: "direccion", header: "Dirección" },
          ],
          getRowId: (item) => item.documento as number,
          getDisplayValue: (item) => item.nombre as string,
          title: "Cliente",
          searchKey: "nombre",
        },
      },
    ],
    [clientes],
  )

  return (
    <CrudPage
      data={crud.data}
      loading={crud.loading}
      title="Pedidos"
      description="Gestiona los pedidos de clientes"
      columns={columns}
      formFields={formFields}
      searchKey="num_pedido"
      getRowId={(item) => item.num_pedido}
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
