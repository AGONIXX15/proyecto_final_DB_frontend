"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { api, type MateriaPrima, type Proveedor } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function MateriasPrimasPage() {
  const [data, setData] = useState<MateriaPrima[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MateriaPrima | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [materiasPrimasRes, proveedoresRes] = await Promise.all([
          api.materiasPrimas.getAll(),
          api.proveedores.getAll(),
        ])
        setData(materiasPrimasRes)
        setProveedores(proveedoresRes)
      } catch (error) {
        toast({ title: "Error al cargar datos", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [toast])

  const columns: Column<MateriaPrima>[] = useMemo(
    () => [
      { key: "cod_materia", header: "Código" },
      {
        key: "tipo_materia",
        header: "Tipo",
        render: (item) => <Badge variant="secondary">{item.tipo_materia}</Badge>,
      },
      { key: "descripcion", header: "Descripción" },
      {
        key: "cantidad_existencia",
        header: "Existencia",
        render: (item) => `${item.cantidad_existencia} ${item.unidad_medida}`,
      },
      {
        key: "nit_proveedor",
        header: "Proveedor",
        render: (item) => proveedores.find((p) => p.nit === item.nit_proveedor)?.nombre || item.nit_proveedor,
      },
    ],
    [proveedores],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "tipo_materia", label: "Tipo de Materia", type: "text", required: true },
      { key: "descripcion", label: "Descripción", type: "textarea", required: true },
      { key: "cantidad_existencia", label: "Cantidad en Existencia", type: "number", required: true },
      {
        key: "unidad_medida",
        label: "Unidad de Medida",
        type: "text",
        required: true,
        placeholder: "metros, unidades, carretes...",
      },
      {
        key: "nit_proveedor",
        label: "Proveedor",
        type: "search-select",
        required: true,
        placeholder: "Buscar proveedor...",
        searchSelectConfig: {
          data: proveedores,
          columns: [
            { key: "nit", header: "NIT" },
            { key: "nombre", header: "Nombre" },
            { key: "nombre_contacto", header: "Contacto" },
            { key: "telefono", header: "Teléfono" },
          ],
          getRowId: (item) => item.nit as number,
          getDisplayValue: (item) => item.nombre as string,
          title: "Proveedor",
          searchKey: "nombre",
        },
      },
    ],
    [proveedores],
  )

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((item: MateriaPrima) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (item: MateriaPrima) => {
      try {
        await api.materiasPrimas.delete(item.cod_materia)
        setData((prev) => prev.filter((d) => d.cod_materia !== item.cod_materia))
        toast({ title: "Materia prima eliminada" })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      const newItem = formValues as MateriaPrima
      if (editingItem) {
        const updated = await api.materiasPrimas.update(editingItem.cod_materia, newItem)
        setData((prev) => prev.map((d) => (d.cod_materia === editingItem.cod_materia ? updated : d)))
        toast({ title: "Materia prima actualizada" })
      } else {
        const created = await api.materiasPrimas.create(newItem)
        setData((prev) => [...prev, created])
        toast({ title: "Materia prima creada" })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [formValues, editingItem, toast])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Cargando...</div>
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Materias Primas"
        description="Gestiona el inventario de materias primas"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchKey="tipo_materia"
        getRowId={(item) => item.cod_materia}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Materia Prima"
        fields={formFields}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
