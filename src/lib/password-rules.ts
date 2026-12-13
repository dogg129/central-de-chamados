// Regras de senha usadas no formulário E na configuração do Better Auth (src/lib/auth.ts).
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128

// Traduz os códigos de erro do Better Auth para mensagens claras em português.
export function authErrorMessage(error: { code?: string; message?: string; status?: number }) {
  switch (error.code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Já existe uma conta com este e-mail."
    case "PASSWORD_TOO_SHORT":
      return "A senha deve ter pelo menos 8 caracteres."
    case "PASSWORD_TOO_LONG":
      return "A senha deve ter no máximo 128 caracteres."
    case "INVALID_EMAIL":
      return "E-mail inválido."
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Não foi possível entrar. Verifique o e-mail e a senha."
  }
  if (error.status === 429) return "Muitas tentativas. Aguarde e tente novamente."
  if (error.status && error.status >= 500) return "Erro no servidor. Tente novamente."
  return "Não foi possível concluir a operação. Tente novamente."
}
