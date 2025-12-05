import type { Cliente } from "@/lib/api"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export async function getClientes(): Promise<Cliente[]> {
  const res = await fetch(`${API_URL}/cliente`, { credentials: "include" })
  if (!res.ok) throw new Error("No se pudieron cargar los clientes")
  return res.json()
}

export async function createCliente(cliente: Cliente): Promise<Cliente> {
  const res = await fetch(`${API_URL}/cliente`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cliente),
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo crear el cliente")
  return res.json()
}

export async function updateCliente(cliente: Cliente): Promise<Cliente> {
  const res = await fetch(`${API_URL}/cliente/${cliente.documento}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cliente),
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo actualizar el cliente")
  return res.json()
}

export async function deleteCliente(documento: number): Promise<void> {
  const res = await fetch(`${API_URL}/cliente/${documento}`, {
    method: "DELETE",
    credentials: "include",
  })
  if (!res.ok) throw new Error("No se pudo eliminar el cliente")
}

