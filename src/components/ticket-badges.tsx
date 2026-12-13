import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS, type Role } from "@/lib/permissions"
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/ticket"

const STATUS_TONE = { OPEN: "blue", IN_PROGRESS: "amber", DONE: "green" } as const
const PRIORITY_TONE = { LOW: "neutral", MEDIUM: "neutral", HIGH: "red" } as const

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Badge tone={PRIORITY_TONE[priority]}>{PRIORITY_LABELS[priority]}</Badge>
}

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={role === "ADMIN" ? "green" : "neutral"}>{ROLE_LABELS[role]}</Badge>
}
