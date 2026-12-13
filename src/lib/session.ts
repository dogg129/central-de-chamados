import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { Role } from "@/lib/permissions"

export type CurrentUser = { id: string; name: string; email: string; role: Role }

// 1) A sessão vem do cookie (Better Auth). 2) O PERFIL vem do banco, a cada requisição:
// se um administrador mudar o perfil de alguém, vale imediatamente, sem esperar novo login.
// cache() evita repetir as consultas na mesma requisição.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true },
  })
})

// Usada em TODA página privada e em TODA Server Action. Sem sessão válida -> login.
export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login?auth=required")
  }
  return user
}

// Para páginas exclusivas de alguns perfis. Quem não tem permissão volta ao dashboard.
export async function requireRole(allowed: Role[]) {
  const user = await requireUser()
  if (!allowed.includes(user.role)) {
    redirect("/dashboard?error=forbidden")
  }
  return user
}
