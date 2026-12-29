'use client'

import { useState, useTransition } from 'react'
import { apagarVenda } from '../app/acoes'
import type { Venda } from '../banco/consultas'
import { diaCurto } from '../dominio/dias'
import { emReais } from '../dominio/dinheiro'

export function UltimasVendas({ vendas, podeApagar }: { vendas: Venda[]; podeApagar: boolean }) {
  const [confirmando, setConfirmando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string>()
  const [apagando, iniciar] = useTransition()

  function apagar(id: string) {
    iniciar(async () => {
      const resposta = await apagarVenda(id)
      setAviso(resposta.aviso)
      setConfirmando(null)
    })
  }

  return (
    <section className="bloco" aria-labelledby="titulo-ultimas">
      <h2 id="titulo-ultimas">Últimas vendas</h2>
      {vendas.length === 0 && <p>Nenhuma venda neste mês. A primeira que você registrar aparece aqui.</p>}
      <ul className="ultimas">
        {vendas.map((v) => (
          <li key={v.id}>
            <span><b>{emReais(v.valor, true)}</b> {v.vendedor}, {diaCurto(v.dia)}, {v.pecas === 1 ? '1 peça' : `${v.pecas} peças`}</span>
            {podeApagar && (confirmando === v.id ? (
              <span className="confirmar">
                <button autoFocus disabled={apagando} onClick={() => apagar(v.id)}>Apagar mesmo</button>
                <button disabled={apagando} onClick={() => setConfirmando(null)}>Manter</button>
              </span>
            ) : (
              <button onClick={() => setConfirmando(v.id)} aria-label={`Apagar venda de ${emReais(v.valor, true)} de ${v.vendedor}`}>Apagar</button>
            ))}
          </li>
        ))}
      </ul>
      {aviso && <p className="erro" role="alert">{aviso}</p>}
    </section>
  )
}
