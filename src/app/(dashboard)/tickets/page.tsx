import Link from "next/link"
import { Notice } from "@/components/notice"
import { PageHeader } from "@/components/page-header"
import { PlusIcon } from "@/components/icons"
import { TicketFiltersForm } from "@/components/ticket-filters"
import { TicketTable } from "@/components/ticket-table"
import { buttonVariants } from "@/components/ui/button"
import { canCreateTicket, canManageTickets, ticketScope, type Role } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { buildTicketFilterWhere, hasActiveFilters, parseTicketFilters } from "@/lib/ticket"

const TITLES: Record<Role, string> = {
  ADMIN: "Chamados",
  REQUESTER: "Meus chamados",
  TECHNICIAN: "Chamados atribuídos",
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[]
    status?: string | string[]
    priority?: string | string[]
    msg?: string
    error?: string
  }>
}) {
  const user = await requireUser()
  const params = await searchParams

  const filters = parseTicketFilters(params)

  // AND: o escopo do perfil NUNCA pode ser removido por um filtro da URL.
  const [tickets, technicians] = await Promise.all([
    prisma.ticket.findMany({
      where: { AND: [ticketScope(user), buildTicketFilterWhere(filters)] },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        number: true,
        title: true,
        status: true,
        priority: true,
        createdAt: true,
        requester: { select: { name: true } },
        technician: { select: { id: true, name: true } },
      },
    }),
    canManageTickets(user.role)
      ? prisma.user.findMany({
          where: { role: "TECHNICIAN" },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
  ])

  const active = hasActiveFilters(filters)

  return (
    <>
      <PageHeader
        title={TITLES[user.role]}
        action={
          canCreateTicket(user.role) ? (
            <Link href="/tickets/new" className={buttonVariants()}>
              <PlusIcon /> Novo chamado
            </Link>
          ) : undefined
        }
      />
      <Notice msg={params.msg} error={params.error} />
      <TicketFiltersForm
        // key: ao limpar/mudar a URL o formulário é recriado e os campos acompanham os filtros.
        key={`${filters.q}|${filters.status}|${filters.priority}`}
        filters={filters}
        active={active}
      />

      {tickets.length === 0 ? (
        <p className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/5">
          {active
            ? "Nenhum chamado encontrado com esses filtros."
            : user.role === "TECHNICIAN"
              ? "Nenhum chamado atribuído a você."
              : "Nenhum chamado cadastrado."}
        </p>
      ) : (
        <TicketTable
          tickets={tickets}
          canAssign={canManageTickets(user.role)}
          technicians={technicians}
          returnTo="/tickets"
        />
      )}
    </>
  )
}
