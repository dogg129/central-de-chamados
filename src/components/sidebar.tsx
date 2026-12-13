"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { logout } from "@/actions/auth"
import { CloseIcon, MenuIcon } from "@/components/icons"
import { RoleBadge } from "@/components/ticket-badges"
import { Button } from "@/components/ui/button"
import { canManageUsers, type Role } from "@/lib/permissions"
import { cn } from "@/lib/utils"

// Client Component: precisa do usePathname() (item ativo) e de estado (menu do celular).
export function Sidebar({
  user,
}: {
  user: { name: string; email: string; role: Role }
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Os links aparecem conforme o perfil; o servidor também protege cada página.
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tickets", label: "Chamados" },
    ...(canManageUsers(user.role) ? [{ href: "/users", label: "Usuários" }] : []),
  ]

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const nav = (
    <nav aria-label="Menu principal" className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setOpen(false)}
          aria-current={isActive(link.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2 text-sm",
            isActive(link.href)
              ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-sidebar-accent/60"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )

  const account = (
    <div className="flex flex-col gap-3">
      <div className="flex min-w-0 items-center gap-3 rounded-xl border border-sidebar-border bg-card p-3">
        <div
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
        >
          {user.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join("") || "U"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <div className="mt-1">
            <RoleBadge role={user.role} />
          </div>
        </div>
      </div>
      <form action={logout}>
        <Button type="submit" variant="outline" className="w-full bg-card">
          Sair
        </Button>
      </form>
    </div>
  )

  return (
    <>
      {/* Desktop: navegação lateral */}
      <aside className="hidden w-60 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 md:flex">
        <p className="px-3 pt-2 text-base font-semibold">Central de Chamados</p>
        {nav}
        <div className="mt-2 border-t pt-4">{account}</div>
      </aside>

      {/* Celular: barra compacta com botão "Menu" */}
      <div className="border-b bg-sidebar md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="font-semibold">Central de Chamados</p>
          <Button
            variant="outline"
            size="sm"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen(!open)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
            Menu
          </Button>
        </div>
        {open ? (
          <div id="menu-mobile" className="flex flex-col gap-4 px-4 pb-4">
            {nav}
            {account}
          </div>
        ) : null}
      </div>
    </>
  )
}
