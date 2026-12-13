// Configuração do Prisma 7 (o arquivo precisa se chamar prisma.config.ts
// para ser encontrado automaticamente pelos comandos `prisma ...`).
import { defineConfig } from "prisma/config"
import "dotenv/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // process.env (em vez de env()) evita erro em `prisma generate` quando
    // o .env ainda não existe. Migrações e o app exigem DATABASE_URL.
    url: process.env.DATABASE_URL ?? "",
  },
})
