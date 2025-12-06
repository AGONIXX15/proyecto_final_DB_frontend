"use client"

import { useEffect, useMemo, useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { getColegios, getUniformes } from "@/lib/api/dashboard"
import { createUniforme, deleteUniforme, updateUniforme } from "@/lib/api/uniformes"
import type { Uniforme, Colegio } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function UniformesPage() {
  const [data, setData] = useState<Uniforme[]>([])
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Uniforme | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    async function fetchData() {
      try {
        const [colegiosData, uniformesData] = await Promise.all([getColegios(), getUniformes()])
        setColegios(colegiosData)
        setData(uniformesData)
      } catch (error: any) {
        toast({ title: "Error", description: "No se pudieron cargar los datos" })
      }
    }
    fetchData()
  }, [])

  const columns: Column<Uniforme>[] = useMemo(
    () => [
      { key: "id_uniforme", header: "ID" },
      { key: "tipo_uniforme", header: "Tipo" },
      {
        key: "color",
        header: "Color",
        render: (item) => <Badge variant="outline">{item.color}</Badge>,
      },
      { key: "tipo_tela", header: "Tela" },
      {
        key: "id_colegio",
        header: "Colegio",
        render: (item) => colegios.find((c) => c.id_colegio === item.id_colegio)?.nombre || item.id_colegio,
      },
    ],
    [colegios],
  )

  const formFields: FormField[] = useMemo(
    () => [
      { key: "tipo_uniforme", label: "Tipo de Uniforme", type: "text", required: true },
      { key: "color", label: "Color", type: "text", required: true },
      { key: "tipo_tela", label: "Tipo de Tela", type: "text", required: true },
      { key: "bordado", label: "Bordado", type: "text", required: true },
      { key: "estampado", label: "Estampado", type: "text", required: true },
      { key: "detalles", label: "Detalles", type: "textarea", required: true },
      {
        key: "id_colegio",
        label: "Colegio",
        type: "search-select",
        required: true,
        placeholder: "Buscar colegio...",
        searchSelectConfig: {
          data: colegios,
          columns: [
            { key: "id_colegio", header: "ID" },
            { key: "nombre", header: "Nombre" },
            { key: "direccion", header: "Dirección" },
            { key: "telefono", header: "Teléfono" },
          ],
          getRowId: (item) => item.id_colegio as number,
          getDisplayValue: (item) => item.nombre as string,
          title: "Colegio",
          searchKey: "nombre",
        },
      },
    ],
    [colegios],
  )

  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ id_uniforme: data.length > 0 ? Math.max(...data.map((d) => d.id_uniforme)) + 1 : 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Uniforme) => {
    setEditingItem(item)
    setFormValues({ ...item })
    setFormOpen(true)
  }

  const handleDelete = async (item: Uniforme) => {
    try {
      await deleteUniforme(item.id_uniforme)
      setData(data.filter((d) => d.id_uniforme !== item.id_uniforme))
      toast({ title: "Uniforme eliminado" })
    } catch (error: any) {
      toast({ title: "Error", description: "No se pudo eliminar" })
    }
  }

  const handleSubmit = async () => {
    try {
      const newItem = { ...formValues, id_colegio: Number(formValues.id_colegio) } as Uniforme
      if (editingItem) {
        const updated = await updateUniforme(newItem)
        setData(data.map((d) => (d.id_uniforme === editingItem.id_uniforme ? updated : d)))
        toast({ title: "Uniforme actualizado" })
      } else {
        const created = await createUniforme(newItem)
        setData([...data, created])
        toast({ title: "Uniforme creado" })
      }
      setFormOpen(false)
    } catch (error: any) {
      toast({ title: "Error", description: "Error con la operación" })
    }
  }

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        title="Uniformes"
        description="Gestiona los uniformes por colegio"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        getRowId={(item) => item.id_uniforme}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Uniforme"
        fields={formFields.map((f) => ({
          ...f,
          required: editingItem === null,
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
