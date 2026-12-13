export const STATUSES = ["OPEN", "IN_PROGRESS", "DONE"] as const
export type TicketStatus = (typeof STATUSES)[number]

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const
export type TicketPriority = (typeof PRIORITIES)[number]

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Aberto",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluído",
}

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
}

export function isStatus(value: string): value is TicketStatus {
  return (STATUSES as readonly string[]).includes(value)
}

export function isPriority(value: string): value is TicketPriority {
  return (PRIORITIES as readonly string[]).includes(value)
}

// 24 -> "CH-024"
export function ticketCode(number: number) {
  return `CH-${String(number).padStart(3, "0")}`
}

// Data do chamado em Brasília: "10 dez."
export function formatTicketDate(date: Date) {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    timeZone: "America/Sao_Paulo",
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ""
  return `${get("day")} ${get("month")}`
}

export type TicketFilters = {
  q: string
  status: "" | TicketStatus
  priority: "" | TicketPriority
}

function firstQueryValue(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}

// Parâmetros repetidos usam o primeiro valor. Status e prioridade inválidos são descartados.
export function parseTicketFilters(params: {
  q?: string | string[]
  status?: string | string[]
  priority?: string | string[]
}): TicketFilters {
  const q = firstQueryValue(params.q).trim().slice(0, 100)
  const status = firstQueryValue(params.status)
  const priority = firstQueryValue(params.priority)
  return {
    q,
    status: isStatus(status) ? status : "",
    priority: isPriority(priority) ? priority : "",
  }
}

// Converte os filtros em condições do Prisma. Os três se combinam (E).
export function buildTicketFilterWhere(filters: TicketFilters) {
  return {
    ...(filters.q ? { title: { contains: filters.q, mode: "insensitive" as const } } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
  }
}

export function hasActiveFilters(filters: TicketFilters) {
  return Boolean(filters.q || filters.status || filters.priority)
}
