import Link from "next/link"
import { Notice } from "@/components/notice"
import { PageHeader } from "@/components/page-header"
import { PlusIcon } from "@/components/icons"
import { StatCard } from "@/components/stat-card"
import { TicketTable } from "@/components/ticket-table"
import { buttonVariants } from "@/components/ui/button"
import { canCreateTicket, canManageTickets, ticketScope } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

// Dashboard compartilhado pelos três perfis: o que muda é só o ESCOPO da consulta.
// Os indicadores vêm do banco e ignoram os filtros da lista.
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; msg?: string }>
}) {
  const user = await requireUser()
  const { error, msg } = await searchParams
  const scope = ticketScope(user) // administrador: tudo; técnico: atribuídos; solicitante: próprios

  const [byStatus, recent, technicians] = await Promise.all([
    prisma.ticket.groupBy({ by: ["status"], where: scope, _count: { _all: true } }),
    prisma.ticket.findMany({
      where: scope,
      orderBy: { createdAt: "desc" },
      take: 5,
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

  const count = (status: "OPEN" | "IN_PROGRESS" | "DONE") =>
    byStatus.find((row) => row.status === status)?._count._all ?? 0
  const open = count("OPEN")
  const inProgress = count("IN_PROGRESS")
  const done = count("DONE")
  const total = open + inProgress + done

  return (
    <>
      <PageHeader
        title="Dashboard"
        action={
          canCreateTicket(user.role) ? (
            <Link href="/tickets/new" className={buttonVariants()}>
              <PlusIcon /> Novo chamado
            </Link>
          ) : undefined
        }
      />
      <Notice msg={msg} error={error} />

      <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total" value={total} />
        <StatCard label="Abertos" value={open} />
        <StatCard label="Em andamento" value={inProgress} />
        <StatCard label="Concluídos" value={done} />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Chamados recentes</h2>
          <Link href="/tickets" className="text-sm font-medium text-primary hover:underline">
            Ver todos
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/5">
            Nenhum chamado por aqui ainda.
          </p>
        ) : (
          <TicketTable
            tickets={recent}
            canAssign={canManageTickets(user.role)}
            technicians={technicians}
            returnTo="/dashboard"
          />
        )}
      </section>
    </>
  )
}
