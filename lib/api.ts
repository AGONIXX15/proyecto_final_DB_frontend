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

function makeCrudApi<T>(base: string) {
  return {
    getAll: (token: string) => apiRequest<T[]>(base, { token }),
    getOne: (id: number | string, token: string) =>
      apiRequest<T>(`${base}/${id}`, { token }),
    create: (data: Omit<T, "id" | "id_xxx">, token: string) =>
      apiRequest<T>(base, { method: "POST", body: data, token }),
    update: (id: number | string, data: Partial<T>, token: string) =>
      apiRequest<T>(`${base}/${id}`, { method: "PUT", body: data, token }),
    delete: (id: number | string, token: string) =>
      apiRequest<void>(`${base}/${id}`, { method: "DELETE", token }),
  };
}


const adminBase = makeCrudApi<Admin>("/admin")
export const adminApi = {
  ...adminBase,
   login: (credentials: { username: string; password: string }) =>
    apiRequest<{ token: string }>("/admin/login", { method: "POST", body: credentials }),
}
export const clienteApi = makeCrudApi<Cliente>("/cliente");
export const colegioApi = makeCrudApi<Colegio>("/colegios");
export const proveedorApi = makeCrudApi<Proveedor>("/proveedores");
export const uniformeApi = makeCrudApi<Uniforme>("/uniformes");
export const pedidoApi = makeCrudApi<Pedido>("/pedidos");
export const facturaApi = makeCrudApi<Factura>("/facturas");

export const detallePedidoApi = {
  getAll: (token: string) => apiRequest<DetallePedido[]>("/detalle_pedidos", { token }),
  getOne: (num: number, cod: number, token: string) =>
    apiRequest<DetallePedido>(`/detalle_pedidos/${num}/${cod}`, { token }),
  create: (data: DetallePedido, token: string) =>
    apiRequest<DetallePedido>("/detalle_pedidos", { method: "POST", body: data, token }),
  update: (num: number, cod: number, data: Partial<DetallePedido>, token: string) =>
    apiRequest<DetallePedido>(`/detalle_pedidos/${num}/${cod}`, { method: "PUT", body: data, token }),
  delete: (num: number, cod: number, token: string) =>
    apiRequest<void>(`/detalle_pedidos/${num}/${cod}`, { method: "DELETE", token }),
};


// Types
export interface Admin {
  id?: number
  username: string
  password?: string
}

export interface Cliente {
  documento: number
  nombre: string
  // direccion: string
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

export interface errorGo {
  error: string
}
