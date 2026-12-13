import type { z } from "zod"

// Estado devolvido pelas Server Actions para os formulários.
export type FormState = {
  error?: string
  fieldErrors?: Record<string, string>
  // Valores enviados: o React limpa o formulário após a action, então
  // devolvemos o que foi digitado para preencher os campos de novo.
  values?: Record<string, string>
}

// Converte os erros do Zod em { campo: "mensagem" } (só a 1ª mensagem de cada campo).
export function fieldErrorsFrom(error: z.ZodError) {
  const result: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form")
    if (!result[key]) result[key] = issue.message
  }
  return result
}
