import type {
  Admin,
  Cliente,
  Colegio,
  Uniforme,
  Producto,
  Proveedor,
  MateriaPrima,
  Pedido,
  Factura,
  PedidoConDetalles,
  DetallePedido,
  ReporteProductosPendientes,
  ReporteProductosCliente,
  ReporteProductosDisponibles,
  ReporteColegioUniforme,
  ReporteUniformesColegio,
  ReporteVentasColegio,
  ReporteTotalVentas,
} from "./types"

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

export const api = {
  admins: {
    login: (credentials: { username: string; password: string }) =>
      apiRequest<{ token: string }>("/admin/login", { method: "POST", body: credentials, token: null }),
    getAll: () => apiRequest<Admin[]>("/admin"),
    getOne: (id: number) => apiRequest<Admin>(`/admin/${id}`),
    create: (data: Omit<Admin, "id">) => apiRequest<Admin>("/admin", { method: "POST", body: data }),
    update: (id: number, data: Partial<Admin>) => apiRequest<Admin>(`/admin/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/admin/${id}`, { method: "DELETE" }),
  },

  clientes: {
    getAll: () => apiRequest<Cliente[]>("/cliente"),
    getOne: (documento: number) => apiRequest<Cliente>(`/cliente/${documento}`),
    create: (data: Cliente) => apiRequest<Cliente>("/cliente", { method: "POST", body: data }),
    update: (documento: number, data: Partial<Cliente>) =>
      apiRequest<Cliente>(`/cliente/${documento}`, { method: "PUT", body: data }),
    delete: (documento: number) => apiRequest<void>(`/cliente/${documento}`, { method: "DELETE" }),
  },

  colegios: {
    getAll: () => apiRequest<Colegio[]>("/colegios"),
    getOne: (id: number) => apiRequest<Colegio>(`/colegios/${id}`),
    create: (data: Omit<Colegio, "id_colegio">) => apiRequest<Colegio>("/colegios", { method: "POST", body: data }),
    update: (id: number, data: Partial<Colegio>) =>
      apiRequest<Colegio>(`/colegios/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/colegios/${id}`, { method: "DELETE" }),
  },

  uniformes: {
    getAll: () => apiRequest<Uniforme[]>("/uniformes"),
    getOne: (id: number) => apiRequest<Uniforme>(`/uniformes/${id}`),
    create: (data: Omit<Uniforme, "id_uniforme">) => apiRequest<Uniforme>("/uniformes", { method: "POST", body: data }),
    update: (id: number, data: Partial<Uniforme>) =>
      apiRequest<Uniforme>(`/uniformes/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/uniformes/${id}`, { method: "DELETE" }),
  },

  productos: {
    getAll: () => apiRequest<Producto[]>("/producto-terminado"),
    getOne: (id: number) => apiRequest<Producto>(`/producto-terminado/${id}`),
    create: (data: Omit<Producto, "id_producto">) =>
      apiRequest<Producto>("/producto-terminado", { method: "POST", body: data }),
    update: (id: number, data: Partial<Producto>) =>
      apiRequest<Producto>(`/producto-terminado/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/producto-terminado/${id}`, { method: "DELETE" }),
  },

  proveedores: {
    getAll: () => apiRequest<Proveedor[]>("/proveedores"),
    getOne: (nit: number) => apiRequest<Proveedor>(`/proveedores/${nit}`),
    create: (data: Proveedor) => apiRequest<Proveedor>("/proveedores", { method: "POST", body: data }),
    update: (nit: number, data: Partial<Proveedor>) =>
      apiRequest<Proveedor>(`/proveedores/${nit}`, { method: "PUT", body: data }),
    delete: (nit: number) => apiRequest<void>(`/proveedores/${nit}`, { method: "DELETE" }),
  },

  materiasPrimas: {
    getAll: () => apiRequest<MateriaPrima[]>("/materias-primas"),
    getOne: (cod: number) => apiRequest<MateriaPrima>(`/materias-primas/${cod}`),
    create: (data: Omit<MateriaPrima, "cod_materia">) =>
      apiRequest<MateriaPrima>("/materias-primas", { method: "POST", body: data }),
    update: (cod: number, data: Partial<MateriaPrima>) =>
      apiRequest<MateriaPrima>(`/materias-primas/${cod}`, { method: "PUT", body: data }),
    delete: (cod: number) => apiRequest<void>(`/materias-primas/${cod}`, { method: "DELETE" }),
  },

  pedidos: {
    getAll: () => apiRequest<Pedido[]>("/pedidos"),
    getOne: (numPedido: number) => apiRequest<Pedido>(`/pedidos/${numPedido}`),
    create: (data: Omit<Pedido, "num_pedido">) => apiRequest<Pedido>("/pedidos", { method: "POST", body: data }),
    update: (numPedido: number, data: Partial<Pedido>) =>
      apiRequest<Pedido>(`/pedidos/${numPedido}`, { method: "PUT", body: data }),
    delete: (numPedido: number) => apiRequest<void>(`/pedidos/${numPedido}`, { method: "DELETE" }),
    createWithDetails: (data: PedidoConDetalles) =>
      apiRequest<Pedido>("/pedidos/con-detalles", { method: "POST", body: data }),
    updateWithDetails: (numPedido: number, data: PedidoConDetalles) =>
      apiRequest<Pedido>(`/pedidos/con-detalles/${numPedido}`, { method: "PUT", body: data }),
  },

  facturas: {
    getAll: () => apiRequest<Factura[]>("/facturas"),
    getOne: (id: number) => apiRequest<Factura>(`/facturas/${id}`),
    create: (data: Omit<Factura, "num_factura">) => apiRequest<Factura>("/facturas", { method: "POST", body: data }),
    update: (id: number, data: Partial<Factura>) =>
      apiRequest<Factura>(`/facturas/${id}`, { method: "PUT", body: data }),
    delete: (id: number) => apiRequest<void>(`/facturas/${id}`, { method: "DELETE" }),
  },

  detallesPedido: {
    getAll: () => apiRequest<DetallePedido[]>("/detalle_pedidos"),
    getByPedido: (numPedido: number) => apiRequest<DetallePedido[]>(`/detalle_pedidos/${numPedido}`),
  },

  reportes: {
    productosPendientes: () => apiRequest<ReporteProductosPendientes[]>("/reportes/productos-pendientes"),
    productosCliente: (documento: number) =>
      apiRequest<ReporteProductosCliente[]>(`/reportes/productos-cliente/${documento}`),
    productosDisponibles: () => apiRequest<ReporteProductosDisponibles[]>("/reportes/productos-disponibles"),
    colegiosUniformes: () => apiRequest<ReporteColegioUniforme[]>("/reportes/colegios-uniformes"),
    uniformesColegio: () => apiRequest<ReporteUniformesColegio[]>("/reportes/uniformes-colegio"),
    ventasColegio: () => apiRequest<ReporteVentasColegio[]>("/reportes/ventas-colegio"),
    totalVentas: () => apiRequest<ReporteTotalVentas>("/reportes/total-ventas"),
  },
}
