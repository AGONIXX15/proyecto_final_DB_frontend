// Types for all entities in the system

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

// Generic types for CRUD operations
export interface CrudApi<T, ID = number> {
  getAll: () => Promise<T[]>
  getOne: (id: ID) => Promise<T>
  create: (data: Partial<T>) => Promise<T>
  update: (id: ID, data: Partial<T>) => Promise<T>
  delete: (id: ID) => Promise<void>
}
