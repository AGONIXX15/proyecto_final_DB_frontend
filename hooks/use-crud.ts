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
}

export function useCrud<T>({ entityName, api, getItemId }: UseCrudOptions<T>) {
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

  const handleEdit = useCallback((item: T) => {
    setEditingItem(item)
    setFormValues({ ...item } as Record<string, unknown>)
    setFormOpen(true)
  }, [])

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
      if (editingItem) {
        const updated = await api.update(getItemId(editingItem), formValues as Partial<T>)
        setData((prev) => prev.map((d) => (getItemId(d) === getItemId(editingItem) ? updated : d)))
        toast({ title: `${entityName} actualizado` })
      } else {
        const created = await api.create(formValues as Partial<T>)
        setData((prev) => [...prev, created])
        toast({ title: `${entityName} creado` })
      }
      setFormOpen(false)
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    }
  }, [api, editingItem, formValues, getItemId, entityName, toast])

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
