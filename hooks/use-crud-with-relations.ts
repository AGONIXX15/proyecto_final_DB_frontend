"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { useToast } from "@/hooks/use-toast"

interface RelationConfig<R> {
  key: string
  api: { getAll: () => Promise<R[]> }
}

interface UseCrudWithRelationsOptions<T, R extends Record<string, unknown>> {
  entityName: string
  api: {
    getAll: () => Promise<T[]>
    create: (data: Partial<T>) => Promise<T>
    update: (id: number | string, data: Partial<T>) => Promise<T>
    delete: (id: number | string) => Promise<void>
  }
  getItemId: (item: T) => number | string
  relations: RelationConfig<R[keyof R]>[]
}

export function useCrudWithRelations<T, R extends Record<string, unknown>>({
  entityName,
  api,
  getItemId,
  relations,
}: UseCrudWithRelationsOptions<T, R>) {
  const [data, setData] = useState<T[]>([])
  const [relatedData, setRelatedData] = useState<R>({} as R)
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<T | null>(null)
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const { toast } = useToast()

  const apiRef = useRef(api)
  const relationsRef = useRef(relations)

  useEffect(() => {
    apiRef.current = api
    relationsRef.current = relations
  }, [api, relations])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const currentApi = apiRef.current
      const currentRelations = relationsRef.current
      const promises = [currentApi.getAll(), ...currentRelations.map((r) => r.api.getAll())]
      const results = await Promise.all(promises)

      setData(results[0] as T[])

      const related: R = {} as R
      currentRelations.forEach((r, index) => {
        ;(related as Record<string, unknown>)[r.key] = results[index + 1]
      })
      setRelatedData(related)
    } catch (error) {
      toast({ title: "Error al cargar datos", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [toast]) 

  useEffect(() => {
    loadData()
  }, [loadData])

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
    relatedData,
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
