import { AlertIcon, CheckIcon } from "@/components/icons"

const SUCCESS: Record<string, string> = {
  created: "Chamado criado.",
  updated: "Alterações salvas.",
  status: "Status atualizado.",
  deleted: "Chamado excluído.",
  role: "Perfil atualizado.",
  assigned: "Técnico responsável atualizado.",
}

const ERRORS: Record<string, string> = {
  forbidden: "Você não tem permissão para essa ação.",
  "not-found": "Registro não encontrado.",
  failed: "Não foi possível concluir a operação. Tente novamente.",
  "role-self": "Você não pode alterar o seu próprio perfil.",
  "role-invalid": "Perfil inválido.",
  "technician-invalid": "Selecione uma conta com perfil de técnico.",
}

// Mostra o aviso de sucesso (?msg=...) ou de erro (?error=...) vindo da URL.
// A URL só escolhe uma mensagem pronta; nenhum texto da URL é exibido.
export function Notice({ msg, error }: { msg?: string; error?: string }) {
  const text = error ? ERRORS[error] : msg ? SUCCESS[msg] : undefined
  if (!text) return null
  const isError = Boolean(error)

  return (
    <div
      role={isError ? "alert" : "status"}
      className={
        isError
          ? "flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          : "flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
      }
    >
      {isError ? <AlertIcon /> : <CheckIcon />}
      {text}
    </div>
  )
}
