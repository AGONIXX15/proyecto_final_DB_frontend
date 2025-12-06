import type { Column } from "@/components/crud/data-table"
import type { FormField } from "@/components/crud/form-field-renderer"
import type { Admin } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

export const adminsColumns: Column<Admin>[] = [
  { key: "id", header: "ID" },
  { key: "username", header: "Usuario" },
  {
    key: "status",
    header: "Estado",
    render: () => <Badge className="bg-success/20 text-success border-success/30">Activo</Badge>,
  },
]

export const adminsFormFields: FormField[] = [
  { key: "username", label: "Usuario", type: "text", required: true, placeholder: "admin" },
  { key: "password", label: "Contraseña", type: "text", required: true, placeholder: "••••••••" },
]

export const adminsConfig = {
  title: "Administrador",
  description: "Gestiona los usuarios administradores del sistema",
  searchKey: "username" as keyof Admin,
  getRowId: (item: Admin) => item.id || 0,
}
