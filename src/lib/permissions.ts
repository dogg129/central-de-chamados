// Regras de permissão em funções puras (sem banco): fáceis de ler, explicar e testar.
// O servidor SEMPRE usa estas funções; esconder botões na interface é só orientação.

export const ROLES = ["REQUESTER", "TECHNICIAN", "ADMIN"] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  REQUESTER: "Solicitante",
  TECHNICIAN: "Técnico",
  ADMIN: "Administrador",
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value)
}

type Actor = { id: string; role: Role }

// Quais chamados o usuário pode ver (lista, detalhes, indicadores e alterações).
// Entra no "where" do Prisma de TODA consulta de chamados.
//   administrador -> todos ({} = sem restrição)
//   técnico       -> só os atribuídos a ele
//   solicitante   -> só os que ele abriu
export function ticketScope(actor: Actor): { requesterId?: string; technicianId?: string } {
  if (actor.role === "ADMIN") return {}
  if (actor.role === "TECHNICIAN") return { technicianId: actor.id }
  return { requesterId: actor.id }
}

// Solicitante e administrador abrem chamados. O técnico só atende os que recebe.
export function canCreateTicket(role: Role) {
  return role === "REQUESTER" || role === "ADMIN"
}

// Decisão do projeto: editar conteúdo, atribuir técnico e excluir são ações do administrador.
export function canManageTickets(role: Role) {
  return role === "ADMIN"
}

// Administrador e técnico (só nos seus chamados) atualizam o status.
export function canUpdateStatus(role: Role) {
  return role === "ADMIN" || role === "TECHNICIAN"
}

export function canManageUsers(role: Role) {
  return role === "ADMIN"
}

// Regras para mudar o perfil de outra conta. Devolve a mensagem de erro ou null se pode.
export function validateRoleChange(actorId: string, targetId: string, newRole: string) {
  if (!isRole(newRole)) return "Perfil inválido."
  if (actorId === targetId) return "Você não pode alterar o seu próprio perfil."
  return null
}
