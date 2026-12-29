import { emReais } from '../dominio/dinheiro'
import { porcento } from '../dominio/frases'
import type { Andamento } from '../dominio/metas'

/** Marcas redondas (5 mil, 10 mil, 20 mil…) para a fita nunca ter números demais. */
function intervalo(maximo: number): number {
  const ideal = maximo / 8
  const base = 10 ** Math.floor(Math.log10(ideal))
  return ([1, 2, 5, 10].find((n) => n * base >= ideal) ?? 10) * base
}

const curto = (centavos: number) => (centavos >= 100_000 ? `${(centavos / 100_000).toLocaleString('pt-BR')} mil` : (centavos / 100).toLocaleString('pt-BR'))

export function Fita({ andamento: a }: { andamento: Andamento }) {
  const maximo = Math.max(a.meta, a.vendido)
  const posicao = (valor: number) => `${(valor / maximo) * 100}%`
  const passo = intervalo(maximo)
  const numeros = Array.from({ length: Math.floor(maximo / passo) }, (_, i) => (i + 1) * passo).filter((n) => n <= a.vendido && n < maximo * 0.97)
  const alvo = a.estado === 'falta' ? a.vendido + a.faltaHoje : null

  return (
    <figure className="fita">
      <div
        className="fita-trilho"
        role="img"
        aria-label={`Vendido ${emReais(a.vendido)} de ${emReais(a.meta)}, ${porcento(a)} da meta.${alvo ? ` Para bater a meta de hoje, precisa chegar a ${emReais(alvo)}.` : ''}`}
      >
        <div className="fita-pano" style={{ clipPath: `inset(0 ${100 - (a.vendido / maximo) * 100}% 0 0)` }}>
          <div className="fita-riscos" style={{ backgroundSize: `${(passo / 5 / maximo) * 100}% 100%` }} />
          {numeros.map((n, i) => (
            <span key={n} className={i % 2 === 0 ? 'fita-numero alternado' : 'fita-numero'} style={{ left: posicao(n) }}>{curto(n)}</span>
          ))}
        </div>
        <span className="fita-ponta" style={{ left: posicao(a.vendido) }} />
        {alvo && <span className="fita-alfinete" style={{ left: posicao(alvo) }} />}
        {a.vendido > a.meta && <span className="fita-meta" style={{ left: posicao(a.meta) }} />}
      </div>
      <figcaption>
        <span><b>{emReais(a.vendido)}</b> vendidos, {porcento(a)} da meta</span>
        {alvo && <span className="legenda-alfinete">Até o fim do dia: <b>{emReais(alvo)}</b></span>}
        <span>Meta: <b>{emReais(a.meta)}</b></span>
      </figcaption>
    </figure>
  )
}
