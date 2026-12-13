import { updateUserRole } from "@/actions/users"
import { Notice } from "@/components/notice"
import { PageHeader } from "@/components/page-header"
import { RoleBadge } from "@/components/ticket-badges"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { ROLES, ROLE_LABELS } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"

// Só o administrador acessa. Cada linha tem um formulário que chama updateUserRole (Server Action),
// onde o perfil é validado de novo no servidor.
export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string; error?: string }>
}) {
  const admin = await requireRole(["ADMIN"])
  const params = await searchParams

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
    orderBy: { name: "asc" },
  })

  return (
    <>
      <PageHeader title="Usuários" />
      <Notice msg={params.msg} error={params.error} />

      <ul className="flex flex-col divide-y rounded-2xl bg-card shadow-sm ring-1 ring-foreground/5">
        {users.map((user) => (
          <li key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>
            {user.id === admin.id ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RoleBadge role={user.role} /> Você
              </div>
            ) : (
              <form action={updateUserRole.bind(null, user.id)} className="flex items-center gap-2">
                <NativeSelect
                  name="role"
                  defaultValue={user.role}
                  aria-label={`Perfil de ${user.name}`}
                  className="w-44"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </NativeSelect>
                <Button type="submit" variant="outline">
                  Alterar perfil
                </Button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
