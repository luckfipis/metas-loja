'use client'

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="pagina falha">
      <h1>O painel não abriu</h1>
      <p>O banco de dados não respondeu. As vendas já registradas continuam guardadas.</p>
      <button className="botao" onClick={() => reset()}>Tentar de novo</button>
    </main>
  )
}
