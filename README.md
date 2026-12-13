# Central de Chamados

Sistema de gerenciamento de chamados de suporte técnico. Cadastro e login com Better Auth, três perfis com permissões diferentes e dados persistidos em PostgreSQL.

## Tecnologias

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Better Auth · PostgreSQL 16 · Prisma 7 · Zod · React Hook Form. As versões estão em `package.json` e `package-lock.json`.

## Perfis e permissões

| Ação | Solicitante | Técnico | Administrador |
| --- | :---: | :---: | :---: |
| Cadastro público | cria sempre este perfil | — | — |
| Abrir chamado | sim | não | sim |
| Ver lista, detalhes e indicadores | só os que abriu | só os atribuídos a ele | todos |
| Atualizar status | não | só dos atribuídos a ele | todos |
| Editar conteúdo, atribuir técnico, excluir | não | não | sim |
| Gerenciar perfis de usuários | não | não | sim |

A barra lateral identifica a conta conectada pelo nome, e-mail e perfil.

### Regras de negócio

- Editar título/descrição/prioridade, atribuir técnico e excluir chamado são ações **administrativas**.
- O técnico não abre chamados (só atende os atribuídos); o administrador pode abrir e fica como solicitante.
- O administrador não altera o próprio perfil (evita ficar sem administrador). Ao deixar de ser técnico, a conta perde a atribuição dos chamados.
- Ao abrir um chamado fora do seu escopo, o usuário vê a tela **Página não encontrada**. Os dados do chamado ficam protegidos.
- O técnico só envia o campo `status`; qualquer outro campo é ignorado pelo servidor.
- O número do chamado (`CH-024`) é sequencial. Sem paginação na lista.

As regras valem no **servidor** (consultas e Server Actions); esconder botões é só orientação.

## Como executar (Windows / PowerShell)

Para executar o projeto, use Node.js 24.11.1 e npm. Você pode iniciar o PostgreSQL 16 com Docker Desktop ou usar uma instância própria. O mínimo declarado para a aplicação é Node.js 20.19.0.

```powershell
# 1. Variáveis de ambiente (edite os campos PREENCHER_*)
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # cole em BETTER_AUTH_SECRET

# 2. Banco PostgreSQL (porta local 5436)
docker compose up -d db

# 3. Dependências, Prisma Client e tabelas
npm ci
npx prisma generate
npx prisma migrate deploy

# 4. Aplicação
npm run dev        # http://localhost:3000
```

Mantenha o terminal aberto enquanto usar a aplicação. Em desenvolvimento, acesse por `http://localhost:3000` ou `http://127.0.0.1:3000`. Se usar outra porta ou publicar a aplicação, configure `BETTER_AUTH_URL` com a URL base usada no navegador.

`DATABASE_URL` precisa usar o mesmo usuário, senha e banco definidos em `POSTGRES_*` e a porta 5436. Para um PostgreSQL próprio, ajuste só a `DATABASE_URL`. Use `npx prisma migrate status` para conferir se as migrações foram aplicadas. Nunca use `prisma migrate reset` nem `docker compose down -v` em banco com dados.

### Preparar os perfis (primeiro administrador)

O cadastro público cria só solicitantes. Cadastre as contas em `/register` e, depois, promova pelo terminal (lê a `DATABASE_URL` do `.env`; não há credenciais no repositório):

```powershell
npm run user:role -- admin@exemplo.com ADMIN
npm run user:role -- tecnico@exemplo.com TECHNICIAN
```

Depois do primeiro administrador, os demais perfis podem ser alterados pela tela **Usuários**.

## Scripts

| Comando | Função |
| --- | --- |
| `npm run dev` / `build` / `start` | Desenvolvimento, build e execução de produção |
| `npm run typecheck` / `npm run lint` | TypeScript e ESLint |
| `npm run user:role -- <email> <perfil>` | Define o perfil de uma conta |
| `npm run db:generate` / `db:deploy` / `db:migrate` / `db:studio` | Prisma |
