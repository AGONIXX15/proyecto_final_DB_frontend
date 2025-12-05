export async function getClientes() {
  const res = await fetch("http://localhost:8080/cliente", { cache: "no-store", method:"GET" })
  return res.json()
}

export async function getColegios() {
  const res = await fetch("http://localhost:8080/colegios", { cache: "no-store", method: "GET" })
  return res.json()
}

export async function getUniformes() {
  const res = await fetch("http://localhost:8080/uniforme", {cache: "no-store", method:"GET"})
}

export async function getPedidos() {
  const res = await fetch("http://localhost:8080/pedidos", { cache: "no-store", method:"GET" })
  return res.json()
}

export async function getFacturas() {
  const res = await fetch("http://localhost:8080/facturas", { cache: "no-store", method:"GET" })
  return res.json()
}

export async function getProveedores() {
  const res = await fetch("http://localhost:8080/proveedores", { cache: "no-store" })
  return res.json()
}

export async function getMateriasPrimas() {
  const res = await fetch("http://localhost:8080/materias-primas", { cache: "no-store" })
  return res.json()
}

