"use client"

// Último recurso: erro no layout raiz. Precisa definir <html> e <body>.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "sans-serif", padding: "2rem" }}>
        <h1>Erro ao carregar o Central de Chamados</h1>
        <p>Tente novamente.</p>
        <button type="button" onClick={reset}>
          Tentar novamente
        </button>
      </body>
    </html>
  )
}
