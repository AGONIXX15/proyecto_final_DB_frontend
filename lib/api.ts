const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  body?: unknown
  token?: string | null
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token = getToken() } = options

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

export const api = {
  // Admin
  admins: {
    login: (credentials: { username: string; password: string }) =>
      apiRequest<{ token: string }>("/admin/login", { method: "POST", body: credentials, token: null }),
    getAll: () => apiRequest<Admin[]>("/admin"),
    getOne: (id: number) => apiRequest<Admin>(`/admin/${id}`),
    create: (data: Omit<Admin, "id">) => apiRequest<Admin>("/admin", { method: "POST", body: data }),
    update: (id: number, data: Partial<Admin>) => apiRequest<Admin>(`/admin/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/admin/${id}`, { method: "DELETE" }),
  },

  // Cliente
  clientes: {
    getAll: () => apiRequest<Cliente[]>("/cliente"),
    getOne: (documento: number) => apiRequest<Cliente>(`/cliente/${documento}`),
    create: (data: Cliente) => apiRequest<Cliente>("/cliente", { method: "POST", body: data }),
    update: (documento: number, data: Partial<Cliente>) =>
      apiRequest<Cliente>(`/cliente/${documento}`, { method: "PUT", body: data }),
    delete: (documento: number) => apiRequest<void>(`/cliente/${documento}`, { method: "DELETE" }),
  },

  // Colegio
  colegios: {
    getAll: () => apiRequest<Colegio[]>("/colegios"),
    getOne: (id: number) => apiRequest<Colegio>(`/colegios/${id}`),
    create: (data: Omit<Colegio, "id_colegio">) => apiRequest<Colegio>("/colegios", { method: "POST", body: data }),
    update: (id: number, data: Partial<Colegio>) =>
      apiRequest<Colegio>(`/colegios/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/colegios/${id}`, { method: "DELETE" }),
  },

  // Uniforme
  uniformes: {
    getAll: () => apiRequest<Uniforme[]>("/uniformes"),
    getOne: (id: number) => apiRequest<Uniforme>(`/uniformes/${id}`),
    create: (data: Omit<Uniforme, "id_uniforme">) => apiRequest<Uniforme>("/uniformes", { method: "POST", body: data }),
    update: (id: number, data: Partial<Uniforme>) =>
      apiRequest<Uniforme>(`/uniformes/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/uniformes/${id}`, { method: "DELETE" }),
  },

  // Proveedor
  proveedores: {
    getAll: () => apiRequest<Proveedor[]>("/proveedores"),
    getOne: (nit: number) => apiRequest<Proveedor>(`/proveedores/${nit}`),
    create: (data: Proveedor) => apiRequest<Proveedor>("/proveedores", { method: "POST", body: data }),
    update: (nit: number, data: Partial<Proveedor>) =>
      apiRequest<Proveedor>(`/proveedores/${nit}`, { method: "PUT", body: data }),
    delete: (nit: number) => apiRequest<void>(`/proveedores/${nit}`, { method: "DELETE" }),
  },

  // Materia Prima
  materiasPrimas: {
    getAll: () => apiRequest<MateriaPrima[]>("/materias_primas"),
    getOne: (cod: number) => apiRequest<MateriaPrima>(`/materias_primas/${cod}`),
    create: (data: Omit<MateriaPrima, "cod_materia">) =>
      apiRequest<MateriaPrima>("/materias_primas", { method: "POST", body: data }),
    update: (cod: number, data: Partial<MateriaPrima>) =>
      apiRequest<MateriaPrima>(`/materias_primas/${cod}`, { method: "PUT", body: data }),
    delete: (cod: number) => apiRequest<void>(`/materias_primas/${cod}`, { method: "DELETE" }),
  },

  // Pedido
  pedidos: {
    getAll: () => apiRequest<Pedido[]>("/pedidos"),
    getOne: (numPedido: number) => apiRequest<Pedido>(`/pedidos/${numPedido}`),
    create: (data: Omit<Pedido, "num_pedido">) => apiRequest<Pedido>("/pedidos", { method: "POST", body: data }),
    update: (numPedido: number, data: Partial<Pedido>) =>
      apiRequest<Pedido>(`/pedidos/${numPedido}`, { method: "PUT", body: data }),
    delete: (numPedido: number) => apiRequest<void>(`/pedidos/${numPedido}`, { method: "DELETE" }),
  },

  // Detalle Pedido
  detallesPedido: {
    getAll: () => apiRequest<DetallePedido[]>("/detalle_pedidos"),
    getOne: (numPedido: number, codProducto: number) =>
      apiRequest<DetallePedido>(`/detalle_pedidos/${numPedido}/${codProducto}`),
    create: (data: DetallePedido) => apiRequest<DetallePedido>("/detalle_pedidos", { method: "POST", body: data }),
    update: (numPedido: number, codProducto: number, data: Partial<DetallePedido>) =>
      apiRequest<DetallePedido>(`/detalle_pedidos/${numPedido}/${codProducto}`, { method: "PUT", body: data }),
    delete: (numPedido: number, codProducto: number) =>
      apiRequest<void>(`/detalle_pedidos/${numPedido}/${codProducto}`, { method: "DELETE" }),
  },

  // Factura
  facturas: {
    getAll: () => apiRequest<Factura[]>("/facturas"),
    getOne: (id: number) => apiRequest<Factura>(`/facturas/${id}`),
    create: (data: Omit<Factura, "num_factura">) => apiRequest<Factura>("/facturas", { method: "POST", body: data }),
    update: (id: number, data: Partial<Factura>) =>
      apiRequest<Factura>(`/facturas/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/facturas/${id}`, { method: "DELETE" }),
  },
}
