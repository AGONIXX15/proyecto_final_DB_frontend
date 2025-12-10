import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import type { Admin } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

export const adminsColumns: Column<Admin>[] = [
  { key: "ID", header: "ID" },
  { key: "username", header: "Usuario" },
  {
    key: "role",
    header: "Rol",
    render: (item) => (
      <Badge variant={item.role === "admin" ? "default" : "secondary"}>
        {item.role === "admin" ? "Administrador" : "Vendedor"}
      </Badge>
    ),
  },
  {
    key: "status",
    header: "Estado",
    render: () => <Badge className="bg-success/20 text-success border-success/30">Activo</Badge>,
  },
]

export const adminsFormFields: FormField[] = [
  { key: "username", label: "Usuario", type: "text", required: true, placeholder: "admin" },
  { key: "password", label: "Contraseña", type: "password", requiredOnCreate: true, placeholder: "••••••••" },
  {
    key: "role",
    label: "Rol",
    type: "select",
    required: true,
    options: [
      { value: "admin", label: "Administrador" },
      { value: "vendedor", label: "Vendedor" },
    ],
  },
]

export const adminsConfig = {
  title: "Administrador",
  description: "Gestiona los usuarios administradores del sistema",
  searchKey: "username" as keyof Admin,
  getRowId: (item: Admin) => item.id ?? -1,
}
