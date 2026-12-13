import LoginForm from "@/components/forms/login-form"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>
}) {
  const { auth } = await searchParams
  // requireUser() redireciona para cá com ?auth=required (sem sessão ou sessão expirada).
  return <LoginForm notice={auth === "required" ? "Faça login para continuar." : undefined} />
}
