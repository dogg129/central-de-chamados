import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"

// Quem já está logado não precisa ver login/cadastro.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getCurrentUser()) {
    redirect("/dashboard")
  }
  return <main className="flex min-h-screen items-center justify-center p-4">{children}</main>
}
