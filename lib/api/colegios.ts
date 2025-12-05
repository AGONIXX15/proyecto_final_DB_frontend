import type { Colegio } from "@/lib/api"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export async function getColegios(): Promise<Colegio[]> {
  const res = await fetch(`${API_URL}/colegios`, { credentials: "include" })
  if (!res.ok) throw new Error("No se pudieron cargar los clientes")
  return res.json()
}

export async function createColegio(cliente: Colegio): Promise<Colegio> {
  const res = await fetch(`${API_URL}/colegios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cliente),
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo crear el cliente")
  return res.json()
}

export async function updateColegio(colegio: Colegio): Promise<Colegio> {
  const res = await fetch(`${API_URL}/colegios/${colegio.id_colegio}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(colegio),
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo actualizar el cliente")
  return res.json()
}

export async function deleteColegio(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/colegios/${id}`, {
    method: "DELETE",
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo eliminar el cliente")
}


