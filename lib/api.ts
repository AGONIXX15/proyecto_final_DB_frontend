const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  body?: unknown
  token?: string | null
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const config: RequestInit = {
    method,
    headers,
  }

  if (body) {
    config.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config)

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Error desconocido" }))
    throw new Error(error.message || `Error ${response.status}`)
  }

  return response.json()
}

// Admin endpoints
export const adminApi = {
  login: (credentials: { username: string; password: string }) =>
    apiRequest<{ token: string }>("/admin/login", { method: "POST", body: credentials }),
  getAll: (token: string) => apiRequest<Admin[]>("/admin", { token }),
  create: (data: Omit<Admin, "id">, token: string) =>
    apiRequest<Admin>("/admin", { method: "POST", body: data, token }),
  update: (id: number, data: Partial<Admin>, token: string) =>
    apiRequest<Admin>(`/admin/${id}`, { method: "PUT", body: data, token }),
  delete: (id: number, token: string) => apiRequest<void>(`/admin/${id}`, { method: "DELETE", token }),
}

// Cliente endpoints
export const clienteApi = {
  getAll: (token: string) => apiRequest<Cliente[]>("/cliente", { token }),
  getOne: (documento: number, token: string) => apiRequest<Cliente>(`/cliente/${documento}`, { token }),
  create: (data: Cliente, token: string) => apiRequest<Cliente>("/cliente", { method: "POST", body: data, token }),
  update: (documento: number, data: Partial<Cliente>, token: string) =>
    apiRequest<Cliente>(`/cliente/${documento}`, { method: "PUT", body: data, token }),
  delete: (documento: number, token: string) => apiRequest<void>(`/cliente/${documento}`, { method: "DELETE", token }),
}

// Colegio endpoints
export const colegioApi = {
  getAll: (token: string) => apiRequest<Colegio[]>("/colegios", { token }),
  getOne: (id: number, token: string) => apiRequest<Colegio>(`/colegios/${id}`, { token }),
  create: (data: Omit<Colegio, "id_colegio">, token: string) =>
    apiRequest<Colegio>("/colegios", { method: "POST", body: data, token }),
  update: (id: number, data: Partial<Colegio>, token: string) =>
    apiRequest<Colegio>(`/colegios/${id}`, { method: "PUT", body: data, token }),
  delete: (id: number, token: string) => apiRequest<void>(`/colegios/${id}`, { method: "DELETE", token }),
}

// Uniforme endpoints
export const uniformeApi = {
  getAll: (token: string) => apiRequest<Uniforme[]>("/uniformes", { token }),
  getOne: (id: number, token: string) => apiRequest<Uniforme>(`/uniformes/${id}`, { token }),
  create: (data: Omit<Uniforme, "id_uniforme">, token: string) =>
    apiRequest<Uniforme>("/uniformes", { method: "POST", body: data, token }),
  update: (id: number, data: Partial<Uniforme>, token: string) =>
    apiRequest<Uniforme>(`/uniformes/${id}`, { method: "PUT", body: data, token }),
  delete: (id: number, token: string) => apiRequest<void>(`/uniformes/${id}`, { method: "DELETE", token }),
}

// Proveedor endpoints
export const proveedorApi = {
  getAll: (token: string) => apiRequest<Proveedor[]>("/proveedores", { token }),
  getOne: (nit: number, token: string) => apiRequest<Proveedor>(`/proveedores/${nit}`, { token }),
  create: (data: Proveedor, token: string) =>
    apiRequest<Proveedor>("/proveedores", { method: "POST", body: data, token }),
  update: (nit: number, data: Partial<Proveedor>, token: string) =>
    apiRequest<Proveedor>(`/proveedores/${nit}`, { method: "PUT", body: data, token }),
  delete: (nit: number, token: string) => apiRequest<void>(`/proveedores/${nit}`, { method: "DELETE", token }),
}

// Materia Prima endpoints
export const materiaPrimaApi = {
  getAll: (token: string) => apiRequest<MateriaPrima[]>("/materias_primas", { token }),
  getOne: (cod: number, token: string) => apiRequest<MateriaPrima>(`/materias_primas/${cod}`, { token }),
  create: (data: Omit<MateriaPrima, "cod_materia">, token: string) =>
    apiRequest<MateriaPrima>("/materias_primas", { method: "POST", body: data, token }),
  update: (cod: number, data: Partial<MateriaPrima>, token: string) =>
    apiRequest<MateriaPrima>(`/materias_primas/${cod}`, { method: "PUT", body: data, token }),
  delete: (cod: number, token: string) => apiRequest<void>(`/materias_primas/${cod}`, { method: "DELETE", token }),
}

// Pedido endpoints
export const pedidoApi = {
  getAll: (token: string) => apiRequest<Pedido[]>("/pedidos", { token }),
  getOne: (numPedido: number, token: string) => apiRequest<Pedido>(`/pedidos/${numPedido}`, { token }),
  create: (data: Omit<Pedido, "num_pedido">, token: string) =>
    apiRequest<Pedido>("/pedidos", { method: "POST", body: data, token }),
  update: (numPedido: number, data: Partial<Pedido>, token: string) =>
    apiRequest<Pedido>(`/pedidos/${numPedido}`, { method: "PUT", body: data, token }),
  delete: (numPedido: number, token: string) => apiRequest<void>(`/pedidos/${numPedido}`, { method: "DELETE", token }),
}

// Detalle Pedido endpoints
export const detallePedidoApi = {
  getAll: (token: string) => apiRequest<DetallePedido[]>("/detalle_pedidos", { token }),
  getOne: (numPedido: number, codProducto: number, token: string) =>
    apiRequest<DetallePedido>(`/detalle_pedidos/${numPedido}/${codProducto}`, { token }),
  create: (data: DetallePedido, token: string) =>
    apiRequest<DetallePedido>("/detalle_pedidos", { method: "POST", body: data, token }),
  update: (numPedido: number, codProducto: number, data: Partial<DetallePedido>, token: string) =>
    apiRequest<DetallePedido>(`/detalle_pedidos/${numPedido}/${codProducto}`, { method: "PUT", body: data, token }),
  delete: (numPedido: number, codProducto: number, token: string) =>
    apiRequest<void>(`/detalle_pedidos/${numPedido}/${codProducto}`, { method: "DELETE", token }),
}

// Factura endpoints
export const facturaApi = {
  getAll: (token: string) => apiRequest<Factura[]>("/facturas", { token }),
  getOne: (id: number, token: string) => apiRequest<Factura>(`/facturas/${id}`, { token }),
  create: (data: Omit<Factura, "num_factura">, token: string) =>
    apiRequest<Factura>("/facturas", { method: "POST", body: data, token }),
  update: (id: number, data: Partial<Factura>, token: string) =>
    apiRequest<Factura>(`/facturas/${id}`, { method: "PUT", body: data, token }),
  delete: (id: number, token: string) => apiRequest<void>(`/facturas/${id}`, { method: "DELETE", token }),
}

// Types
export interface Admin {
  id?: number
  username: string
  password?: string
}

export interface Cliente {
  documento: number
  nombre: string
  direccion: string
  telefono: string
}

export interface Colegio {
  id_colegio: number
  nombre: string
  direccion: string
  telefono: string
}

export interface Uniforme {
  id_uniforme: number
  tipo_uniforme: string
  color: string
  tipo_tela: string
  bordado: string
  estampado: string
  detalles: string
  id_colegio: number
}

export interface Proveedor {
  nit: number
  nombre: string
  direccion: string
  telefono: string
  nombre_contacto: string
}

export interface MateriaPrima {
  cod_materia: number
  tipo_materia: string
  descripcion: string
  cantidad_existencia: number
  unidad_medida: string
  nit_proveedor: number
}

export interface Pedido {
  num_pedido: number
  fecha_encargo: string
  fecha_entrega: string
  abono: number
  estado: string
  medidas: string
  doc_cliente: number
}

export interface DetallePedido {
  num_pedido: number
  cod_producto: number
  cantidad: number
  medidas: string
  observaciones: string
}

export interface Factura {
  num_factura: number
  fecha: string
  total: number
  num_pedido: number
}
