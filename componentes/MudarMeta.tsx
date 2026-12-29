'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { mudarMeta, type Resposta } from '../app/acoes'

export function MudarMeta({ meta }: { meta: number }) {
  const [resposta, enviar, enviando] = useActionState<Resposta, FormData>(mudarMeta, { vez: 0 })
  const detalhes = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!resposta.sucesso || !detalhes.current) return
    detalhes.current.open = false
    detalhes.current.querySelector('summary')?.focus()
  }, [resposta])

  return (
    <details className="mudar-meta" ref={detalhes}>
      <summary>Mudar a meta</summary>
      <form
        onSubmit={(evento) => {
          evento.preventDefault()
          const dados = new FormData(evento.currentTarget)
          startTransition(() => enviar(dados))
        }}
      >
        <label htmlFor="meta">Meta do mês (R$)</label>
        <input id="meta" name="meta" inputMode="decimal" autoComplete="off" defaultValue={(meta / 100).toLocaleString('pt-BR')}
          aria-invalid={resposta.aviso ? true : undefined} aria-describedby="resposta-meta" />
        <button className="botao" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar meta'}</button>
        <p id="resposta-meta" className="erro" role="status">{resposta.aviso}</p>
      </form>
    </details>
  )
}
