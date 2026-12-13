import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { prisma } from "@/lib/prisma"
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/password-rules"

const authOrigin = process.env.BETTER_AUTH_URL
const trustedOrigins = authOrigin ? [new URL(authOrigin).origin] : []

if (authOrigin) {
  const url = new URL(authOrigin)
  if (url.protocol === "http:" && url.hostname === "localhost") {
    trustedOrigins.push(`http://127.0.0.1${url.port ? `:${url.port}` : ""}`)
  } else if (url.protocol === "http:" && url.hostname === "127.0.0.1") {
    trustedOrigins.push(`http://localhost${url.port ? `:${url.port}` : ""}`)
  }
}

// O Better Auth cuida de cadastro, login, senha (hash) e sessão.
// O perfil (role) NÃO é um campo do Better Auth: a coluna "role" tem padrão REQUESTER no banco,
// então todo cadastro público vira solicitante, e só um administrador altera o perfil.
export const auth = betterAuth({
  trustedOrigins,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
  },
  // nextCookies: permite gravar/apagar cookies dentro de Server Actions (logout). Deve ser o último plugin.
  plugins: [nextCookies()],
})
