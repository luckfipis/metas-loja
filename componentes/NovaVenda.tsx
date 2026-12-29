'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { registrarVenda, type Resposta } from '../app/acoes'
import type { Erros } from '../dominio/formularios'

interface Props {
  vendedores: { id: string; nome: string }[]
  hoje: string
}

export function NovaVenda({ vendedores, hoje }: Props) {
  const [resposta, enviar, enviando] = useActionState<Resposta, FormData>(registrarVenda, { vez: 0 })
  const formulario = useRef<HTMLFormElement>(null)
  const valor = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (resposta.sucesso) {
      // Fica quem vendeu e o dia, que costumam se repetir. Só limpa o que muda a cada venda.
      const campos = formulario.current?.elements
      ;(campos?.namedItem('valor') as HTMLInputElement).value = ''
      ;(campos?.namedItem('pecas') as HTMLInputElement).value = '1'
      valor.current?.focus()
    } else if (resposta.erros) {
      formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
  }, [resposta])

  const erro = (campo: keyof Erros) => resposta.erros?.[campo]
  const ligar = (campo: keyof Erros) => ({
    id: campo,
    name: campo,
    'aria-invalid': erro(campo) ? true : undefined,
    'aria-describedby': erro(campo) ? `erro-${campo}` : undefined,
  })
  const mensagem = (campo: keyof Erros) => erro(campo) && <p className="erro" id={`erro-${campo}`}>{erro(campo)}</p>

  return (
    <section className="bloco registrar" aria-labelledby="titulo-venda">
      <h2 id="titulo-venda">Registrar venda</h2>
      {/* onSubmit em vez de action: com action, o React limparia o que a pessoa digitou quando desse erro. */}
      <form
        ref={formulario}
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault()
          const dados = new FormData(evento.currentTarget)
          startTransition(() => enviar(dados))
        }}
      >
        <div className="campo">
          <label htmlFor="vendedor">Quem vendeu</label>
          <select {...ligar('vendedor')} defaultValue="">
            <option value="" disabled>Escolha</option>
            {vendedores.map((v) => <option key={v.id} value={v.id}>{v.nome}</option>)}
          </select>
          {mensagem('vendedor')}
        </div>
        <div className="dupla">
          <div className="campo">
            <label htmlFor="valor">Valor (R$)</label>
            <input ref={valor} {...ligar('valor')} inputMode="decimal" autoComplete="off" placeholder="189,90" />
            {mensagem('valor')}
          </div>
          <div className="campo">
            <label htmlFor="pecas">Peças</label>
            <input {...ligar('pecas')} type="number" min={1} max={99} defaultValue={1} />
            {mensagem('pecas')}
          </div>
        </div>
        <div className="campo">
          <label htmlFor="dia">Dia</label>
          <input {...ligar('dia')} type="date" min={`${hoje.slice(0, 7)}-01`} max={hoje} defaultValue={hoje} />
          {mensagem('dia')}
        </div>
        <button className="botao" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar venda'}</button>
        <p className={resposta.aviso ? 'erro' : 'sucesso'} role="status">{resposta.aviso ?? resposta.sucesso}</p>
      </form>
    </section>
  )
}
