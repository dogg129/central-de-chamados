// Registra erros SOMENTE no servidor (terminal). Nada disto vai para o navegador:
// o usuário recebe apenas mensagens genéricas.
export function logError(context: string, error: unknown) {
  console.error(`[central] ${context}`, error)
}
