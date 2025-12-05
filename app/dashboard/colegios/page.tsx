"use client"

import { useEffect, useState } from "react"
import { DataTable, type Column } from "@/components/data-table"
import { EntityForm, type FormField } from "@/components/entity-form"
import { mockColegios } from "@/lib/mock-data"
import type { Colegio } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

import { createColegio, getColegios, updateColegio, deleteColegio } from "@/lib/api/colegios"

const columns: Column<Colegio>[] = [
  { key: "id_colegio", header: "ID" },
  { key: "nombre", header: "Nombre" },
  { key: "direccion", header: "Dirección" },
  { key: "telefono", header: "Teléfono" },
]

const formFields: FormField[] = [
  { key: "id_colegio", label: "ID Colegio", type: "number", required: true },
  { key: "nombre", label: "Nombre", type: "text", required: true, placeholder: "Colegio ABC" },
  { key: "direccion", label: "Dirección", type: "text", required: true, placeholder: "Calle 100 #15-20" },
  { key: "telefono", label: "Teléfono", type: "text", required: true, placeholder: "601-555-1000" },
]

export default function ColegiosPage() {
  const [colegios, setColegios] = useState<Colegio[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Colegio | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getColegios()
        setColegios(data)
      } catch (error: any) {
        toast({ title: "Error", description: "No se pudieron cargar los clientes" })
      }
    }

    fetchData()
  }, [])



  const handleAdd = () => {
    setEditingItem(null)
    setFormValues({ id_colegio: Math.max(...colegios.map((c) => c.id_colegio)) + 1 })
    setFormOpen(true)
  }

  const handleEdit = (item: Colegio) => {
    setEditingItem(item)
    setFormValues(Object(item))
    setFormOpen(true)
  }

  const handleDelete = async (item: Colegio) => {
    try {
      await deleteColegio(item.id_colegio)
      setColegios(colegios.filter((d) => d.id_colegio !== item.id_colegio))
      toast({ title: "Colegio eliminado", description: `Se eliminó ${item.nombre}` })
    } catch (error: any) {
      throw new Error(error)
    }
  }



  const handleSubmit = async () => {
    try {

      if (editingItem) {
        const updated = await updateColegio(formValues as unknown as Colegio)
        setColegios(colegios.map((c) => (c.id_colegio === updated.id_colegio ? updated : c)))
        toast({ title: "Colegio actualizado" })
      } else {
        const created = await createColegio(formValues as unknown as Colegio);
        setColegios([...colegios, formValues as unknown as Colegio])
        toast({ title: "Colegio creado" })
      }
      setFormOpen(false)
    } catch (error: any) {

    }
  }

  return (
    <>
      <DataTable
        data={colegios}
        columns={columns}
        title="Colegios"
        description="Gestiona los colegios registrados"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        getRowId={(item) => item.id_colegio}
      />
      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Colegio"
        fields={formFields.map((f) => ({
          ...f,
          required: editingItem === null,
          disabled: editingItem !== null && f.key === "id_colegio",
        }))}
        values={formValues}
        onChange={(key, value) => setFormValues({ ...formValues, [key]: value })}
        onSubmit={handleSubmit}
        isEditing={!!editingItem}
      />
    </>
  )
}
