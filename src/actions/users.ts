"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { canManageUsers, isRole, validateRoleChange } from "@/lib/permissions"
import { logError } from "@/lib/log"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

// Somente administrador altera perfis, e nunca o próprio (evita ficar sem administrador).
export async function updateUserRole(targetId: string, formData: FormData) {
  const admin = await requireUser()
  if (!canManageUsers(admin.role)) redirect("/dashboard?error=forbidden")

  const role = String(formData.get("role") ?? "")
  if (validateRoleChange(admin.id, targetId, role) || !isRole(role)) {
    redirect(`/users?error=${admin.id === targetId ? "role-self" : "role-invalid"}`)
  }

  let found = false
  try {
    found = await prisma.$transaction(async (tx) => {
      const result = await tx.user.updateMany({ where: { id: targetId }, data: { role } })
      if (result.count === 0) return false
      // Quem deixa de ser técnico perde a atribuição dos chamados.
      if (role !== "TECHNICIAN") {
        await tx.ticket.updateMany({
          where: { technicianId: targetId },
          data: { technicianId: null },
        })
      }
      return true
    })
  } catch (error) {
    logError("updateUserRole", error)
    redirect("/users?error=failed")
  }
  if (!found) redirect("/users?error=not-found")

  revalidatePath("/users")
  revalidatePath("/tickets")
  revalidatePath("/dashboard")
  redirect("/users?msg=role")
}
