"use client"

import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import {
  PRIORITIES,
  PRIORITY_LABELS,
  STATUSES,
  STATUS_LABELS,
  type TicketFilters,
} from "@/lib/ticket"

// Client Component: os selects enviam o formulário (GET) assim que mudam.
// Os filtros ficam na URL: /tickets?q=...&status=...&priority=...  (combináveis).
export function TicketFiltersForm({
  filters,
  active,
}: {
  filters: TicketFilters
  active: boolean
}) {
  return (
    <form
      method="get"
      action="/tickets"
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) event.currentTarget.requestSubmit()
      }}
      className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <Input
        name="q"
        type="search"
        defaultValue={filters.q}
        placeholder="Pesquisar por título"
        aria-label="Pesquisar por título"
        className="sm:w-72"
      />
      <NativeSelect
        name="status"
        defaultValue={filters.status}
        aria-label="Status"
        className="sm:w-48"
      >
        <option value="">Todos os status</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect
        name="priority"
        defaultValue={filters.priority}
        aria-label="Prioridade"
        className="sm:w-48"
      >
        <option value="">Todas as prioridades</option>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_LABELS[priority]}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" variant="outline">
        Filtrar
      </Button>
      {active ? (
        <Link href="/tickets" className={buttonVariants({ variant: "link" })}>
          Limpar filtros
        </Link>
      ) : null}
    </form>
  )
}
