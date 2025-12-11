// Types for all entities in the system

export interface Admin {
  id?: number
  username: string
  password?: string
  rol?: "admin" | "vendedor"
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

export interface Producto {
  cod_producto: number
  nombre: string
  categoria: string
  descripcion: string
  talla: string
  sexo: "M" | "F"
  precio: number
  cantidad_existencia: number
  estado: string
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
  doc_cliente: number
}

export interface DetallePedido {
  num_pedido: number
  cod_producto: number
  tipo_producto: "uniforme" | "producto" // Relación polimórfica
  cantidad: number
  medidas: string
  observaciones: string
  precio_unidad?: number
}

export interface Factura {
  num_factura: number
  fecha: string
  total: number
  num_pedido: number
}

export interface PedidoConDetalles {
  pedido: Omit<Pedido, "num_pedido">
  detalles: Omit<DetallePedido, "num_pedido">[]
}

export interface CrudApi<T, ID = number> {
  getAll: () => Promise<T[]>
  getOne: (id: ID) => Promise<T>
  create: (data: Partial<T>) => Promise<T>
  update: (id: ID, data: Partial<T>) => Promise<T>
  delete: (id: ID) => Promise<void>
}

export interface ReporteProductosPendientes {
  num_pedido: number
  fecha_encargo: string
  fecha_entrega: string
  estado: string
  cliente_nombre: string
  cliente_documento: number
  productos: {
    cod_producto: number
    nombre: string
    tipo_producto: string
    cantidad: number
    medidas: string
    observaciones: string
    precio_unidad: number
  }[]
}

export interface ReporteProductosCliente {
  num_pedido: number
  fecha_encargo: string
  fecha_entrega: string
  estado: string
  productos: {
    cod_producto: number
    nombre: string
    tipo_producto: string
    cantidad: number
    medidas: string
    precio_unidad: number
  }[]
}

export interface ReporteProductosDisponibles {
  cod_producto: number
  nombre: string
  categoria: string
  descripcion: string
  talla: string
  sexo: string
  precio: number
  cantidad_existencia: number
  estado: string
}

export interface ReporteColegioUniforme {
  id_colegio: number
  nombre_colegio: string
  direccion: string
  telefono: string
  uniformes: {
    id_uniforme: number
    tipo_uniforme: string
    color: string
    tipo_tela: string
    bordado: string
    estampado: string
    detalles: string
  }[]
}

export interface ReporteUniformesColegio {
  id_uniforme: number
  tipo_uniforme: string
  color: string
  tipo_tela: string
  bordado: string
  estampado: string
  detalles: string
  nombre_colegio: string
}

export interface ReporteVentasColegio {
  id_colegio: number
  nombre_colegio: string
  total_pedidos: number
  total_ventas: number
  pedidos: {
    num_pedido: number
    fecha_encargo: string
    fecha_entrega: string
    estado: string
    total: number
  }[]
}

export interface ReporteTotalVentas {
  total_ventas: number
  total_pedidos: number
  pedidos_completados: number
  pedidos_pendientes: number
  ventas_por_mes: {
    mes: string
    total: number
  }[]
}
