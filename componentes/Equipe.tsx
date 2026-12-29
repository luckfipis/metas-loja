import type { Vendedor } from '../banco/consultas'
import { emReais } from '../dominio/dinheiro'

const media = (total: number, quantos: number) => (quantos === 0 ? null : total / quantos)

export function Equipe({ equipe, meta, mostrarHoje }: { equipe: Vendedor[]; meta: number; mostrarHoje: boolean }) {
  const cota = meta / equipe.length
  return (
    <section className="bloco" aria-labelledby="titulo-equipe">
      <div className="bloco-topo">
        <h2 id="titulo-equipe">Equipe</h2>
        <p>Cada pessoa tem uma parte igual da meta: {emReais(cota)}</p>
      </div>
      <table className="equipe">
        <thead>
          <tr>
            <th scope="col">Quem</th>
            <th scope="col">Vendido no mês</th>
            {mostrarHoje && <th scope="col">Hoje</th>}
            <th scope="col"><abbr title="Valor médio de cada venda">Venda média</abbr></th>
            <th scope="col"><abbr title="Média de peças em cada venda">Peças por venda</abbr></th>
          </tr>
        </thead>
        <tbody>
          {equipe.map((p) => {
            const parte = p.vendido / cota
            const ticket = media(p.vendido, p.atendimentos)
            const pecas = media(p.pecas, p.atendimentos)
            return (
              <tr key={p.id}>
                <th scope="row">{p.nome}</th>
                <td data-nome="Vendido no mês">
                  <span className="valor-e-parte">{emReais(p.vendido)} <small>{Math.floor(parte * 100)}%</small></span>
                  <span className="mini-fita" aria-hidden="true"><i style={{ width: `${Math.min(100, parte * 100)}%` }} /></span>
                </td>
                {mostrarHoje && <td data-nome="Hoje">{emReais(p.vendidoHoje)}</td>}
                <td data-nome="Venda média">{ticket === null ? 'sem vendas' : emReais(ticket)}</td>
                <td data-nome="Peças por venda">{pecas === null ? 'sem vendas' : pecas.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
