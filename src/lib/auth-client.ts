import { createAuthClient } from "better-auth/react"

// Sem baseURL: o cliente usa o endereço atual do navegador
// (funciona em localhost:3000 e em qualquer outro host/porta).
export const authClient = createAuthClient()
