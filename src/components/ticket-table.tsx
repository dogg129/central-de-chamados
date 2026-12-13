import Link from "next/link"
import { assignTicketTechnician } from "@/actions/tickets"
import { PriorityBadge, StatusBadge } from "@/components/ticket-badges"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { formatTicketDate, ticketCode, type TicketPriority, type TicketStatus } from "@/lib/ticket"

export type TicketRow = {
  id: string
  number: number
  title: string
  status: TicketStatus
  priority: TicketPriority
  createdAt: Date
  requester: { name: string }
  technician: { id: string; name: string } | null
}

type TechnicianOption = { id: string; name: string }
type ReturnTo = "/dashboard" | "/tickets"

function TechnicianAssignmentForm({
  ticket,
  technicians,
  returnTo,
}: {
  ticket: TicketRow
  technicians: TechnicianOption[]
  returnTo: ReturnTo
}) {
  return (
    <form action={assignTicketTechnician} className="flex min-w-52 items-center gap-2">
      <input type="hidden" name="ticketId" value={ticket.id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <NativeSelect
        name="technicianId"
        defaultValue={ticket.technician?.id ?? ""}
        aria-label={`Técnico responsável pelo ${ticketCode(ticket.number)}`}
        className="h-8 min-w-0 flex-1 text-xs"
      >
        <option value="">Sem técnico</option>
        {technicians.map((technician) => (
          <option key={technician.id} value={technician.id}>
            {technician.name}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" variant="outline" size="xs" className="px-2">
        Salvar
      </Button>
    </form>
  )
}

// Server Component. Desktop: tabela. Celular: cartões (mesmos dados, dois layouts).
export function TicketTable({
  tickets,
  canAssign = false,
  technicians = [],
  returnTo = "/tickets",
}: {
  tickets: TicketRow[]
  canAssign?: boolean
  technicians?: TechnicianOption[]
  returnTo?: ReturnTo
}) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl bg-card shadow-sm ring-1 ring-foreground/5 md:block">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-muted text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">ID</th>
              <th scope="col" className="px-4 py-3 font-medium">Título</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium">Prioridade</th>
              <th scope="col" className="px-4 py-3 font-medium">Solicitante</th>
              <th scope="col" className="px-4 py-3 font-medium">Técnico responsável</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td className="px-4 py-3 text-muted-foreground">{ticketCode(ticket.number)}</td>
                <td className="px-4 py-3">
                  <Link href={`/tickets/${ticket.id}`} className="font-medium text-primary hover:underline">
                    {ticket.title}
                  </Link>
                </td>
                <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
                <td className="px-4 py-3"><PriorityBadge priority={ticket.priority} /></td>
                <td className="px-4 py-3">{ticket.requester.name}</td>
                <td className="px-4 py-3">
                  {canAssign ? (
                    <TechnicianAssignmentForm
                      ticket={ticket}
                      technicians={technicians}
                      returnTo={returnTo}
                    />
                  ) : (
                    (ticket.technician?.name ?? "Sem técnico")
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="rounded-2xl bg-card p-4 shadow-sm ring-1 ring-foreground/5">
            <p className="text-xs text-muted-foreground">
              {ticketCode(ticket.number)} · {formatTicketDate(ticket.createdAt)}
            </p>
            <Link href={`/tickets/${ticket.id}`} className="mt-1 block font-medium text-primary">
              {ticket.title}
            </Link>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {ticket.requester.name} · {ticket.technician?.name ?? "Sem técnico"}
            </p>
            {canAssign ? (
              <div className="mt-3 border-t pt-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Técnico responsável
                </p>
                <TechnicianAssignmentForm
                  ticket={ticket}
                  technicians={technicians}
                  returnTo={returnTo}
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  )
}
