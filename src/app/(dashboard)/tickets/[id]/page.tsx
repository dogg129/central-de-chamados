import Link from "next/link"
import { notFound } from "next/navigation"
import { deleteTicket, updateTicketStatus } from "@/actions/tickets"
import { DeleteTicketButton } from "@/components/delete-ticket-button"
import { ArrowLeftIcon } from "@/components/icons"
import { Notice } from "@/components/notice"
import { StatusForm } from "@/components/status-form"
import { PriorityBadge, StatusBadge } from "@/components/ticket-badges"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { canManageTickets, canUpdateStatus, ticketScope } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { formatTicketDate, ticketCode } from "@/lib/ticket"

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ msg?: string }>
}) {
  const user = await requireUser()
  const { id } = await params
  const { msg } = await searchParams

  // Aplica o mesmo escopo da lista para evitar expor chamados de outras contas.
  const ticket = await prisma.ticket.findFirst({
    where: { AND: [{ id }, ticketScope(user)] },
    include: {
      requester: { select: { name: true } },
      technician: { select: { name: true } },
    },
  })
  if (!ticket) {
    notFound()
  }

  const code = ticketCode(ticket.number)

  return (
    <>
      <Link
        href="/tickets"
        className="flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeftIcon /> Chamados
      </Link>
      <Notice msg={msg} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{code}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{ticket.title}</h1>
        </div>
        {canManageTickets(user.role) ? (
          <div className="flex gap-2">
            <Link href={`/tickets/${ticket.id}/edit`} className={buttonVariants({ variant: "outline" })}>
              Editar
            </Link>
            <DeleteTicketButton action={deleteTicket.bind(null, ticket.id)} code={code} />
          </div>
        ) : null}
      </div>

      <Card className="max-w-3xl">
        <CardContent className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="mt-1"><StatusBadge status={ticket.status} /></dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Prioridade</dt>
              <dd className="mt-1"><PriorityBadge priority={ticket.priority} /></dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Aberto em</dt>
              <dd className="mt-1">{formatTicketDate(ticket.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Solicitante</dt>
              <dd className="mt-1">{ticket.requester.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Técnico responsável</dt>
              <dd className="mt-1">{ticket.technician?.name ?? "Sem técnico"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Atualizado em</dt>
              <dd className="mt-1">{formatTicketDate(ticket.updatedAt)}</dd>
            </div>
          </dl>
          <div>
            <h2 className="text-sm text-muted-foreground">Descrição</h2>
            <p className="mt-1 text-sm whitespace-pre-wrap">{ticket.description}</p>
          </div>
        </CardContent>
      </Card>

      {canUpdateStatus(user.role) ? (
        <Card className="max-w-3xl">
          <CardContent className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Atualizar status</h2>
            <StatusForm
              key={ticket.status}
              action={updateTicketStatus.bind(null, ticket.id)}
              current={ticket.status}
            />
          </CardContent>
        </Card>
      ) : null}
    </>
  )
}
