"use client"

import { useState, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"

interface UseCrudOptions<T> {
  entityName: string
  api: {
    getAll: () => Promise<T[]>
    create: (data: Partial<T>) => Promise<T>
    update: (id: number | string, data: Partial<T>) => Promise<T>
    delete: (id: number | string) => Promise<void>
  }
  getItemId: (item: T) => number | string
  sensitiveFields?: string[]
  numericFields?: string[]
  dateFields?: string[]
  primaryKey?: string
}

const convertNumericFields = (data: Record<string, unknown>, numericFields: string[]): Record<string, unknown> => {
  const result = { ...data }
  for (const field of numericFields) {
    if (field in result && result[field] !== "" && result[field] !== null && result[field] !== undefined) {
      const value = result[field]
      if (typeof value === "string") {
        result[field] = value.includes(".") ? Number.parseFloat(value) : Number.parseInt(value, 10)
      }
    }
  }
  return result
}

const convertDateToISO = (dateString: string): string => {
  if (!dateString) return dateString
  // Si ya está en formato ISO con T, devolverlo tal cual
  if (dateString.includes("T")) return dateString
  // Convertir "2025-12-11" a "2025-12-11T00:00:00Z"
  return `${dateString}T00:00:00Z`
}

const convertDateFields = (data: Record<string, unknown>, dateFields: string[]): Record<string, unknown> => {
  const result = { ...data }
  for (const field of dateFields) {
    if (field in result && result[field] && typeof result[field] === "string") {
      result[field] = convertDateToISO(result[field] as string)
    }
  }
  return result
}

export function useCrud<T>({
  entityName,
  api,
  getItemId,
  sensitiveFields = ["password"],
  numericFields = ["precio", "cantidad", "abono", "precio_unidad", "cantidad_existencia", "costo_unitario", "total"],
  dateFields = [
    "fecha",
    "fecha_pedido",
    "fecha_entrega",
    "fecha_encargo",
    "fecha_creacion",
    "fecha_actualizacion",
    "fecha_factura",
  ],
  primaryKey,
}: UseCrudOptions<T> & { primaryKey?: string }) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<T | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const result = await api.getAll()
      setData(result)
    } catch (error) {
      toast({ title: "Error al cargar datos", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [api, toast])

  const handleAdd = useCallback(() => {
    setEditingItem(null)
    setFormValues({})
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback(
    (item: T) => {
      setEditingItem(item)
      const itemCopy = { ...item } as Record<string, unknown>
      sensitiveFields.forEach((field) => {
        delete itemCopy[field]
      })
      setFormValues(itemCopy)
      setFormOpen(true)
    },
    [sensitiveFields],
  )

  const handleDelete = useCallback(
    async (item: T) => {
      try {
        await api.delete(getItemId(item))
        setData((prev) => prev.filter((d) => getItemId(d) !== getItemId(item)))
        toast({ title: `${entityName} eliminado` })
      } catch (error) {
        toast({ title: "Error al eliminar", variant: "destructive" })
      }
    },
    [api, getItemId, entityName, toast],
  )

  const handleSubmit = useCallback(async () => {
    try {
      const filteredData = Object.fromEntries(
        Object.entries(formValues).filter(([_, value]) => value !== "" && value !== undefined && value !== null),
      )
      let dataToSend = convertNumericFields(filteredData, numericFields)
      dataToSend = convertDateFields(dataToSend, dateFields) as Partial<T>

      if (editingItem) {
        const itemId = getItemId(editingItem)

        if (primaryKey && editingItem) {
          dataToSend[primaryKey] = (editingItem as Record<string, unknown>)[primaryKey]
        }

        console.log("[v0] Actualizando item con ID:", itemId)
        console.log("[v0] Datos a enviar:", dataToSend)

        const updated = await api.update(itemId, dataToSend as Partial<T>)
        setData((prev) =>
          prev.map((d) => (getItemId(d) === itemId ? ({ ...editingItem, ...dataToSend, ...updated } as T) : d)),
        )
        toast({ title: `${entityName} actualizado` })
      } else {
        const created = await api.create(dataToSend as Partial<T>)
        setData((prev) => [...prev, { ...dataToSend, ...created } as T])
        toast({ title: `${entityName} creado` })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [api, editingItem, formValues, getItemId, entityName, toast, numericFields, dateFields, primaryKey])

  const updateFormValue = useCallback((key: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [key]: value }))
  }, [])

  return {
    data,
    setData,
    loading,
    formOpen,
    setFormOpen,
    editingItem,
    formValues,
    loadData,
    handleAdd,
    handleEdit,
    handleDelete,
    handleSubmit,
    updateFormValue,
  }
}
