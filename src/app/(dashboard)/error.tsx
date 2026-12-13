"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

// Mostrado quando algo inesperado quebra uma página privada (ex.: banco fora do ar).
// Só mensagem genérica: detalhes técnicos ficam no terminal do servidor.
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") console.error(error)
  }, [error])

  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-3xl bg-card p-8 shadow-md ring-1 ring-foreground/5">
      <h1 className="text-xl font-semibold">Erro ao carregar a página</h1>
      <p className="text-sm text-muted-foreground">
        Tente novamente.
      </p>
      {error.digest ? (
        <p className="text-xs text-muted-foreground">Código do erro: {error.digest}</p>
      ) : null}
      <Button onClick={reset}>Tentar novamente</Button>
    </div>
  )
}
