import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"

// A página inicial só encaminha: logado -> dashboard, visitante -> login.
export default async function HomePage() {
  const user = await getCurrentUser()
  redirect(user ? "/dashboard" : "/login")
}
