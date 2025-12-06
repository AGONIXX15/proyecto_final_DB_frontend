import type { Admin, Cliente, Colegio, Uniforme, Proveedor, MateriaPrima, Pedido, DetallePedido, Factura } from "./api"

export const mockAdmins: Admin[] = [
  { id: 1, username: "admin1" },
  { id: 2, username: "admin2" },
  { id: 3, username: "superadmin" },
]

export const mockClientes: Cliente[] = [
  { documento: 12345678, nombre: "Juan Pérez García", direccion: "Calle 123 #45-67", telefono: "310-555-1234" },
  { documento: 23456789, nombre: "María López Rodríguez", direccion: "Carrera 45 #12-34", telefono: "320-555-2345" },
  { documento: 34567890, nombre: "Carlos Martínez Silva", direccion: "Avenida 67 #89-01", telefono: "315-555-3456" },
  { documento: 45678901, nombre: "Ana Rodríguez Torres", direccion: "Diagonal 23 #45-67", telefono: "318-555-4567" },
  { documento: 56789012, nombre: "Pedro Sánchez Gómez", direccion: "Transversal 12 #34-56", telefono: "312-555-5678" },
]

export const mockColegios: Colegio[] = [
  { id_colegio: 1, nombre: "Colegio San José", direccion: "Calle 100 #15-20", telefono: "601-555-1000" },
  { id_colegio: 2, nombre: "Instituto Técnico Industrial", direccion: "Carrera 30 #45-50", telefono: "601-555-2000" },
  { id_colegio: 3, nombre: "Liceo Moderno", direccion: "Avenida 68 #23-45", telefono: "601-555-3000" },
  { id_colegio: 4, nombre: "Colegio Bilingüe Internacional", direccion: "Calle 127 #70-15", telefono: "601-555-4000" },
]

export const mockUniformes: Uniforme[] = [
  {
    id_uniforme: 1,
    tipo_uniforme: "Diario Primaria",
    color: "Azul marino",
    tipo_tela: "Algodón",
    bordado: "Escudo colegio",
    estampado: "N/A",
    detalles: "Cuello redondo",
    id_colegio: 1,
  },
  {
    id_uniforme: 2,
    tipo_uniforme: "Deportivo",
    color: "Blanco/Azul",
    tipo_tela: "Microfibra",
    bordado: "Logo lateral",
    estampado: "Rayas",
    detalles: "Pantalón corto",
    id_colegio: 1,
  },
  {
    id_uniforme: 3,
    tipo_uniforme: "Diario Bachillerato",
    color: "Gris",
    tipo_tela: "Poliéster",
    bordado: "Escudo bordado",
    estampado: "N/A",
    detalles: "Camisa manga larga",
    id_colegio: 2,
  },
  {
    id_uniforme: 4,
    tipo_uniforme: "Gala",
    color: "Blanco",
    tipo_tela: "Lino",
    bordado: "Escudo dorado",
    estampado: "N/A",
    detalles: "Corbata incluida",
    id_colegio: 3,
  },
  {
    id_uniforme: 5,
    tipo_uniforme: "Deportivo Natación",
    color: "Negro/Amarillo",
    tipo_tela: "Lycra",
    bordado: "Nombre",
    estampado: "Logo",
    detalles: "Gorra incluida",
    id_colegio: 4,
  },
]

export const mockProveedores: Proveedor[] = [
  {
    nit: 900123456,
    nombre: "Textiles del Norte S.A.S",
    direccion: "Zona Industrial Km 5",
    telefono: "604-555-1111",
    nombre_contacto: "Roberto Mejía",
  },
  {
    nit: 900234567,
    nombre: "Hilos y Bordados Ltda",
    direccion: "Centro Comercial Mayorista",
    telefono: "604-555-2222",
    nombre_contacto: "Lucía Hernández",
  },
  {
    nit: 900345678,
    nombre: "Telas Premium S.A",
    direccion: "Parque Industrial Sur",
    telefono: "602-555-3333",
    nombre_contacto: "Fernando Castro",
  },
]

export const mockMateriasPrimas: MateriaPrima[] = [
  {
    cod_materia: 1,
    tipo_materia: "Tela",
    descripcion: "Algodón 100% azul marino",
    cantidad_existencia: 500,
    unidad_medida: "metros",
    nit_proveedor: 900123456,
  },
  {
    cod_materia: 2,
    tipo_materia: "Tela",
    descripcion: "Microfibra deportiva blanca",
    cantidad_existencia: 300,
    unidad_medida: "metros",
    nit_proveedor: 900123456,
  },
  {
    cod_materia: 3,
    tipo_materia: "Hilo",
    descripcion: "Hilo poliéster azul",
    cantidad_existencia: 1000,
    unidad_medida: "carretes",
    nit_proveedor: 900234567,
  },
  {
    cod_materia: 4,
    tipo_materia: "Botón",
    descripcion: "Botones plásticos blancos",
    cantidad_existencia: 5000,
    unidad_medida: "unidades",
    nit_proveedor: 900345678,
  },
  {
    cod_materia: 5,
    tipo_materia: "Cierre",
    descripcion: "Cierres metálicos 15cm",
    cantidad_existencia: 200,
    unidad_medida: "unidades",
    nit_proveedor: 900345678,
  },
]

export const mockPedidos: Pedido[] = [
  {
    num_pedido: 1001,
    fecha_encargo: "2025-11-15",
    fecha_entrega: "2025-12-01",
    abono: 150000,
    estado: "Pendiente",
    medidas: "Talla 10",
    doc_cliente: 12345678,
  },
  {
    num_pedido: 1002,
    fecha_encargo: "2025-11-18",
    fecha_entrega: "2025-12-05",
    abono: 200000,
    estado: "En Proceso",
    medidas: "Talla 12",
    doc_cliente: 23456789,
  },
  {
    num_pedido: 1003,
    fecha_encargo: "2025-11-20",
    fecha_entrega: "2025-12-10",
    abono: 100000,
    estado: "Pendiente",
    medidas: "Talla 8",
    doc_cliente: 34567890,
  },
  {
    num_pedido: 1004,
    fecha_encargo: "2025-11-22",
    fecha_entrega: "2025-12-15",
    abono: 250000,
    estado: "Completado",
    medidas: "Talla 14",
    doc_cliente: 45678901,
  },
  {
    num_pedido: 1005,
    fecha_encargo: "2025-11-25",
    fecha_entrega: "2025-12-20",
    abono: 180000,
    estado: "Entregado",
    medidas: "Talla 6",
    doc_cliente: 56789012,
  },
]

export const mockDetallesPedido: DetallePedido[] = [
  { num_pedido: 1001, cod_producto: 1, cantidad: 3, medidas: "Talla 10", observaciones: "Bordado especial en manga" },
  { num_pedido: 1001, cod_producto: 2, cantidad: 2, medidas: "Talla 10", observaciones: "Sin modificaciones" },
  { num_pedido: 1002, cod_producto: 3, cantidad: 5, medidas: "Talla 12", observaciones: "Largo de pantalón: 90cm" },
  { num_pedido: 1003, cod_producto: 1, cantidad: 4, medidas: "Talla 8", observaciones: "Entrega urgente" },
  { num_pedido: 1004, cod_producto: 4, cantidad: 2, medidas: "Talla 14", observaciones: "Incluir corbata extra" },
]

export const mockFacturas: Factura[] = [
  { num_factura: 5001, fecha: "2025-12-01", total: 450000, num_pedido: 1004 },
  { num_factura: 5002, fecha: "2025-12-02", total: 320000, num_pedido: 1005 },
]
