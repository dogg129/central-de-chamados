"use client"

import { useActionState } from "react"
import Link from "next/link"
import { SubmitButton } from "@/components/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from "@/lib/ticket"
import type { FormState } from "@/lib/validation"

type Props = {
  // Server Action (criar ou editar), já pronta na página.
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  cancelHref: string
  submitLabel: string
  initial: { title: string; description: string; priority: string }
  // Só no modo administrador (edição): status e técnico responsável.
  admin?: {
    status: string
    technicianId: string
    technicians: { id: string; name: string }[]
  }
}

// Client Component: useActionState mostra os erros devolvidos pelo servidor.
export function TicketForm({ action, cancelHref, submitLabel, initial, admin }: Props) {
  const [state, formAction] = useActionState(action, {} as FormState)
  const errors = state.fieldErrors ?? {}
  const values = { ...initial, ...state.values }
  const adminValues = admin ? { ...admin, ...state.values } : undefined

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <FieldGroup>
        <Field data-invalid={Boolean(errors.title)}>
          <FieldLabel htmlFor="title">Título</FieldLabel>
          <Input
            id="title"
            name="title"
            defaultValue={values.title}
            placeholder="Ex.: Não consigo acessar meu e-mail"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title ? <FieldError errors={[{ message: errors.title }]} /> : null}
        </Field>

        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="description">Descrição</FieldLabel>
          <Textarea
            id="description"
            name="description"
            rows={5}
            defaultValue={values.description}
            placeholder="Conte o que aconteceu e inclua mensagens de erro, se houver."
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? <FieldError errors={[{ message: errors.description }]} /> : null}
        </Field>

        <Field data-invalid={Boolean(errors.priority)}>
          <FieldLabel htmlFor="priority">Prioridade</FieldLabel>
          <NativeSelect
            id="priority"
            name="priority"
            defaultValue={values.priority}
            aria-invalid={Boolean(errors.priority)}
          >
            <option value="">Selecione a prioridade</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </NativeSelect>
          {errors.priority ? <FieldError errors={[{ message: errors.priority }]} /> : null}
        </Field>

        {adminValues ? (
          <>
            <Field data-invalid={Boolean(errors.status)}>
              <FieldLabel htmlFor="status">Status</FieldLabel>
              <NativeSelect id="status" name="status" defaultValue={adminValues.status}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </NativeSelect>
              {errors.status ? <FieldError errors={[{ message: errors.status }]} /> : null}
            </Field>

            <Field data-invalid={Boolean(errors.technicianId)}>
              <FieldLabel htmlFor="technicianId">Técnico responsável</FieldLabel>
              <NativeSelect
                id="technicianId"
                name="technicianId"
                defaultValue={adminValues.technicianId}
              >
                <option value="">Sem técnico</option>
                {admin?.technicians.map((technician) => (
                  <option key={technician.id} value={technician.id}>
                    {technician.name}
                  </option>
                ))}
              </NativeSelect>
              {errors.technicianId ? (
                <FieldError errors={[{ message: errors.technicianId }]} />
              ) : null}
            </Field>
          </>
        ) : null}
      </FieldGroup>

      <div className="flex flex-wrap justify-end gap-3">
        <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
          Cancelar
        </Link>
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  )
}
