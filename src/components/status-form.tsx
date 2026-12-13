"use client"

import { useActionState } from "react"
import Link from "next/link"
import { SubmitButton } from "@/components/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { STATUSES, STATUS_LABELS } from "@/lib/ticket"
import type { FormState } from "@/lib/validation"

// Client Component: formulário do técnico (e do administrador) para atualizar só o status.
export function StatusForm({
  action,
  current,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  current: string
}) {
  const [state, formAction] = useActionState(action, {} as FormState)
  const error = state.fieldErrors?.status

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor="status">Status</FieldLabel>
        <NativeSelect id="status" name="status" defaultValue={state.values?.status ?? current}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </NativeSelect>
        {error ? <FieldError errors={[{ message: error }]} /> : null}
      </Field>
      <div className="flex flex-wrap justify-end gap-3">
        <Link href="/tickets" className={buttonVariants({ variant: "outline" })}>
          Cancelar
        </Link>
        <SubmitButton>Salvar status</SubmitButton>
      </div>
    </form>
  )
}
