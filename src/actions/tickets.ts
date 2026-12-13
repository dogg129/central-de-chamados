"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import * as z from "zod"
import { canCreateTicket, canManageTickets, canUpdateStatus, ticketScope } from "@/lib/permissions"
import { logError } from "@/lib/log"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { PRIORITIES, STATUSES } from "@/lib/ticket"
import { fieldErrorsFrom, type FormState } from "@/lib/validation"

const SAVE_ERROR = "Não foi possível salvar agora. Tente novamente em instantes."
const FORBIDDEN = "Você não tem permissão para essa ação."
const NOT_FOUND = "Chamado não encontrado."

// Validação no SERVIDOR. O conteúdo do chamado: título, descrição e prioridade.
const contentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "O título deve ter pelo menos 3 caracteres.")
    .max(120, "O título deve ter no máximo 120 caracteres."),
  description: z
    .string()
    .trim()
    .min(5, "A descrição deve ter pelo menos 5 caracteres.")
    .max(2000, "A descrição deve ter no máximo 2000 caracteres."),
  priority: z.enum(PRIORITIES, { error: "Selecione a prioridade." }),
})

// Administrador, ao editar, também define status e técnico.
const adminSchema = contentSchema.extend({
  status: z.enum(STATUSES, { error: "Selecione o status." }),
  technicianId: z.string(),
})

// O técnico só pode enviar o status.
const statusSchema = z.object({
  status: z.enum(STATUSES, { error: "Selecione o status." }),
})

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "")
}

function contentValues(formData: FormData) {
  return {
    title: text(formData, "title"),
    description: text(formData, "description"),
    priority: text(formData, "priority"),
  }
}

// Solicitante e administrador abrem chamados. Status inicial = OPEN (padrão do banco);
// o solicitante do chamado é SEMPRE o usuário da sessão.
export async function createTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  if (!canCreateTicket(user.role)) return { error: "Seu perfil não abre chamados." }

  const parsed = contentSchema.safeParse(contentValues(formData))
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error), values: contentValues(formData) }
  }

  let id: string
  try {
    const ticket = await prisma.ticket.create({
      data: { ...parsed.data, requesterId: user.id },
      select: { id: true },
    })
    id = ticket.id
  } catch (error) {
    logError("createTicket", error)
    return { error: SAVE_ERROR, values: contentValues(formData) }
  }

  revalidatePath("/tickets")
  revalidatePath("/dashboard")
  redirect(`/tickets/${id}?msg=created`)
}

// Somente administrador: editar conteúdo, status e técnico responsável.
export async function updateTicket(
  id: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireUser()
  if (!canManageTickets(user.role)) return { error: FORBIDDEN }

  const values = {
    ...contentValues(formData),
    status: text(formData, "status"),
    technicianId: text(formData, "technicianId"),
  }
  const parsed = adminSchema.safeParse(values)
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values }

  const { technicianId, ...rest } = parsed.data
  try {
    // A atribuição só vale para uma conta com perfil de técnico (conferido no banco).
    if (technicianId) {
      const technician = await prisma.user.findFirst({
        where: { id: technicianId, role: "TECHNICIAN" },
        select: { id: true },
      })
      if (!technician) {
        return {
          fieldErrors: { technicianId: "Selecione uma conta com perfil de técnico." },
          values,
        }
      }
    }

    const result = await prisma.ticket.updateMany({
      where: { id },
      data: { ...rest, technicianId: technicianId || null },
    })
    if (result.count === 0) return { error: NOT_FOUND, values }
  } catch (error) {
    logError("updateTicket", error)
    return { error: SAVE_ERROR, values }
  }

  revalidatePath("/tickets")
  revalidatePath(`/tickets/${id}`)
  revalidatePath("/dashboard")
  redirect(`/tickets/${id}?msg=updated`)
}

// A atribuição rápida da lista mantém a mesma regra do formulário completo:
// somente administradores e contas com perfil técnico podem ser selecionados.
export async function assignTicketTechnician(formData: FormData) {
  const user = await requireUser()
  if (!canManageTickets(user.role)) redirect("/tickets?error=forbidden")

  const id = text(formData, "ticketId").trim()
  const technicianId = text(formData, "technicianId").trim()
  const returnTo = text(formData, "returnTo") === "/dashboard" ? "/dashboard" : "/tickets"

  if (!id) redirect(`${returnTo}?error=not-found`)

  if (technicianId) {
    let technician: { id: string } | null
    try {
      technician = await prisma.user.findFirst({
        where: { id: technicianId, role: "TECHNICIAN" },
        select: { id: true },
      })
    } catch (error) {
      logError("assignTicketTechnician.findTechnician", error)
      redirect(`${returnTo}?error=failed`)
    }

    if (!technician) redirect(`${returnTo}?error=technician-invalid`)
  }

  let updated = 0
  try {
    const result = await prisma.ticket.updateMany({
      where: { id },
      data: { technicianId: technicianId || null },
    })
    updated = result.count
  } catch (error) {
    logError("assignTicketTechnician.updateTicket", error)
    redirect(`${returnTo}?error=failed`)
  }

  if (updated === 0) redirect(`${returnTo}?error=not-found`)

  revalidatePath("/tickets")
  revalidatePath(`/tickets/${id}`)
  revalidatePath("/dashboard")
  redirect(`${returnTo}?msg=assigned`)
}

// Administrador (qualquer chamado) e técnico (apenas os atribuídos a ele) atualizam o status.
// O "where" usa ticketScope: um chamado fora do escopo simplesmente não é encontrado.
// Só o campo "status" é lido e gravado.
export async function updateTicketStatus(
  id: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireUser()
  if (!canUpdateStatus(user.role)) return { error: FORBIDDEN }

  const values = { status: text(formData, "status") }
  const parsed = statusSchema.safeParse(values)
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values }

  try {
    const result = await prisma.ticket.updateMany({
      where: { id, ...ticketScope(user) },
      data: { status: parsed.data.status },
    })
    if (result.count === 0) return { error: NOT_FOUND, values }
  } catch (error) {
    logError("updateTicketStatus", error)
    return { error: SAVE_ERROR, values }
  }

  revalidatePath("/tickets")
  revalidatePath(`/tickets/${id}`)
  revalidatePath("/dashboard")
  redirect(`/tickets/${id}?msg=status`)
}

// Somente administrador.
export async function deleteTicket(id: string) {
  const user = await requireUser()
  if (!canManageTickets(user.role)) redirect("/tickets?error=forbidden")

  let deleted = 0
  try {
    const result = await prisma.ticket.deleteMany({ where: { id } })
    deleted = result.count
  } catch (error) {
    logError("deleteTicket", error)
    redirect("/tickets?error=failed")
  }
  if (deleted === 0) redirect("/tickets?error=not-found")

  revalidatePath("/tickets")
  revalidatePath("/dashboard")
  redirect("/tickets?msg=deleted")
}
