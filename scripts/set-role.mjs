// Define o perfil de uma conta JÁ CADASTRADA. É a forma de criar o primeiro administrador
// (o cadastro público sempre cria "solicitante"). Uso, na raiz do projeto:
//   npm run user:role -- usuario@exemplo.com ADMIN
//   npm run user:role -- tecnico@exemplo.com TECHNICIAN
// Perfis: REQUESTER | TECHNICIAN | ADMIN. Lê DATABASE_URL do .env; não há credenciais no código.
import "dotenv/config"
import pg from "pg"

const ROLES = ["REQUESTER", "TECHNICIAN", "ADMIN"]
const [email, roleArg] = process.argv.slice(2)
const role = (roleArg ?? "").toUpperCase()

if (!email || !ROLES.includes(role)) {
  console.error("Uso: npm run user:role -- <email> <REQUESTER|TECHNICIAN|ADMIN>")
  process.exit(1)
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL não definida. Copie .env.example para .env e preencha.")
  process.exit(1)
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
try {
  await client.connect()
  // role vem da lista fixa acima (validada), nunca de texto livre.
  const result = await client.query(
    `UPDATE "user" SET "role" = '${role}'::"Role", "updatedAt" = now()
     WHERE lower("email") = lower($1) RETURNING "email", "role"`,
    [email]
  )
  if (result.rowCount === 0) {
    console.error(`Nenhuma conta com o e-mail ${email}. Cadastre-se primeiro em /register.`)
    process.exitCode = 1
  } else {
    // Se deixou de ser técnico, remove a atribuição dos chamados dele.
    if (role !== "TECHNICIAN") {
      await client.query(
        `UPDATE "ticket" SET "technicianId" = NULL
         WHERE "technicianId" IN (SELECT "id" FROM "user" WHERE lower("email") = lower($1))`,
        [email]
      )
    }
    console.log(`Perfil de ${result.rows[0].email} agora é ${result.rows[0].role}.`)
  }
} catch (error) {
  console.error("Falha ao atualizar o perfil:", error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
