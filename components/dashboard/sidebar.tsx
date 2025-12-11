"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Users,
  School,
  Shirt,
  Truck,
  Package,
  ClipboardList,
  FileText,
  Receipt,
  BarChart3,
  LogOut,
  X,
  ChevronRight,
  ShieldCheck,
  ShoppingBag,
  PackageCheck,
  type LucideIcon,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

interface NavItem {
  name: string
  href: string
  icon: LucideIcon
  roles: ("admin" | "vendedor")[]
}

const navigation: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart3, roles: ["admin", "vendedor"] },
  { name: "Clientes", href: "/dashboard/clientes", icon: Users, roles: ["admin"] },
  { name: "Colegios", href: "/dashboard/colegios", icon: School, roles: ["admin"] },
  { name: "Uniformes", href: "/dashboard/uniformes", icon: Shirt, roles: ["admin"] },
  { name: "Productos", href: "/dashboard/productos", icon: ShoppingBag, roles: ["admin"] },
  { name: "Proveedores", href: "/dashboard/proveedores", icon: Truck, roles: ["admin"] },
  { name: "Materias Primas", href: "/dashboard/materias-primas", icon: Package, roles: ["admin"] },
  { name: "Pedidos", href: "/dashboard/pedidos", icon: ClipboardList, roles: ["admin", "vendedor"] },
  { name: "Entregas", href: "/dashboard/entregas", icon: PackageCheck, roles: ["admin", "vendedor"] },
  { name: "Detalles Pedido", href: "/dashboard/detalles-pedido", icon: FileText, roles: ["admin"] },
  { name: "Facturas", href: "/dashboard/facturas", icon: Receipt, roles: ["admin"] },
  { name: "Administradores", href: "/dashboard/admins", icon: ShieldCheck, roles: ["admin"] },
  { name: "Reportes", href: "/dashboard/reportes", icon: BarChart3, roles: ["admin"] },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
  onLogout: () => void
}

export function Sidebar({ open, onClose, onLogout }: SidebarProps) {
  const pathname = usePathname()
  const { role, username, isLoading } = useAuth()

  const effectiveRole = role || "admin"
  const filteredNavigation = navigation.filter((item) => item.roles.includes(effectiveRole))

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-full flex-col">
        <SidebarHeader onClose={onClose} />
        <div className="px-4 py-2 border-b border-sidebar-border">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          ) : (
            <>
              <p className="text-sm text-sidebar-foreground font-medium truncate">{username || "Usuario"}</p>
              <p className="text-xs text-sidebar-foreground/60 capitalize">{role || "admin"}</p>
            </>
          )}
        </div>
        {isLoading ? (
          <div className="flex-1 py-4 px-2 space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <SidebarNav pathname={pathname} onItemClick={onClose} items={filteredNavigation} />
        )}
        <SidebarFooter onLogout={onLogout} />
      </div>
    </aside>
  )
}

function SidebarHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
          <Shirt className="w-4 h-4 text-sidebar-primary-foreground" />
        </div>
        <span className="font-semibold text-sidebar-foreground">Uniformes</span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden text-sidebar-foreground hover:bg-sidebar-accent"
        onClick={onClose}
      >
        <X className="h-5 w-5" />
      </Button>
    </div>
  )
}

function SidebarNav({
  pathname,
  onItemClick,
  items,
}: {
  pathname: string
  onItemClick: () => void
  items: NavItem[]
}) {
  return (
    <ScrollArea className="flex-1 py-4">
      <nav className="space-y-1 px-2">
        {items.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
              onClick={onItemClick}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
              {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
            </Link>
          )
        })}
      </nav>
    </ScrollArea>
  )
}

function SidebarFooter({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="p-4 border-t border-sidebar-border">
      <Button
        variant="ghost"
        className="w-full justify-start text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        onClick={onLogout}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Cerrar Sesión
      </Button>
    </div>
  )
}
