import { diaCurto, diaDaSemana, diaPorExtenso, diasDoMes, peso } from '../dominio/dias'
import { emReais } from '../dominio/dinheiro'
import { planoDoDia, type VendasPorDia } from '../dominio/metas'

export function DiaADia({ meta, vendas, mes, hoje }: { meta: number; vendas: VendasPorDia; mes: string; hoje: string }) {
  const dias = diasDoMes(mes).map((dia) => ({ dia, vendido: vendas[dia] ?? 0, plano: planoDoDia(meta, dia), aberta: peso(dia) > 0 }))
  const maximo = Math.max(...dias.map((d) => Math.max(d.vendido, d.plano)))
  const altura = (valor: number) => `${(valor / maximo) * 100}%`

  return (
    <section className="bloco" aria-labelledby="titulo-dias">
      <div className="bloco-topo">
        <h2 id="titulo-dias">Dia a dia</h2>
        <ul className="legenda">
          <li><i className="amostra barra" />Vendido</li>
          <li><i className="amostra traco" />Plano do dia</li>
        </ul>
      </div>
      <div className="grafico" aria-hidden="true">
        {dias.map(({ dia, vendido, plano, aberta }, i) => (
          <div key={dia} className={`coluna${dia === hoje ? ' hoje' : ''}${aberta ? '' : ' fechada'}`}>
            <div className="area">
              {vendido > 0 && <span className="barra" style={{ height: altura(vendido) }} />}
              {aberta && <span className="traco" style={{ bottom: altura(plano) }} />}
              <span className={`dica${i > dias.length / 2 ? ' esquerda' : ''}`}>
                <b>{diaPorExtenso(dia)}</b>
                {aberta || vendido > 0 ? <>{dia > hoje ? 'Ainda não chegou' : `Vendido: ${emReais(vendido)}`}<br />Plano: {emReais(plano)}</> : 'Loja fechada'}
              </span>
            </div>
            <span className="rotulo">{Number(dia.slice(8))}</span>
          </div>
        ))}
      </div>
      <details className="tabela-dias">
        <summary>Ver em tabela</summary>
        <table>
          <thead><tr><th scope="col">Dia</th><th scope="col">Vendido</th><th scope="col">Plano</th></tr></thead>
          <tbody>
            {dias.filter((d) => d.dia <= hoje).map((d) => (
              <tr key={d.dia}>
                <th scope="row">{diaCurto(d.dia)}, {SEMANA[diaDaSemana(d.dia)]}</th>
                <td>{emReais(d.vendido)}</td>
                <td>{d.aberta ? emReais(d.plano) : 'fechada'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
