import { notFound } from "next/navigation"
import { updateTicket } from "@/actions/tickets"
import { PageHeader } from "@/components/page-header"
import { TicketForm } from "@/components/ticket-form"
import { Card, CardContent } from "@/components/ui/card"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"
import { ticketCode } from "@/lib/ticket"

export default async function EditTicketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole(["ADMIN"]) // técnico e solicitante voltam ao dashboard
  const { id } = await params

  const [ticket, technicians] = await Promise.all([
    prisma.ticket.findUnique({ where: { id } }),
    // Só contas com perfil de técnico aparecem na lista de atribuição.
    prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ])
  if (!ticket) {
    notFound()
  }

  return (
    <>
      <PageHeader title={`Editar ${ticketCode(ticket.number)}`} />
      <Card className="max-w-2xl">
        <CardContent>
          <TicketForm
            action={updateTicket.bind(null, ticket.id)}
            cancelHref={`/tickets/${ticket.id}`}
            submitLabel="Salvar alterações"
            initial={{
              title: ticket.title,
              description: ticket.description,
              priority: ticket.priority,
            }}
            admin={{
              status: ticket.status,
              technicianId: ticket.technicianId ?? "",
              technicians,
            }}
          />
        </CardContent>
      </Card>
    </>
  )
}
