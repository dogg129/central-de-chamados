import { redirect } from "next/navigation"
import { createTicket } from "@/actions/tickets"
import { PageHeader } from "@/components/page-header"
import { TicketForm } from "@/components/ticket-form"
import { Card, CardContent } from "@/components/ui/card"
import { canCreateTicket } from "@/lib/permissions"
import { requireUser } from "@/lib/session"

export default async function NewTicketPage() {
  const user = await requireUser()
  if (!canCreateTicket(user.role)) redirect("/tickets?error=forbidden")

  return (
    <>
      <PageHeader title="Novo chamado" />
      <Card className="max-w-2xl">
        <CardContent>
          <TicketForm
            action={createTicket}
            cancelHref="/tickets"
            submitLabel="Criar chamado"
            initial={{ title: "", description: "", priority: "" }}
          />
        </CardContent>
      </Card>
    </>
  )
}
