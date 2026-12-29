import Link from 'next/link'
import { notFound } from 'next/navigation'
import { banco } from '../banco/conexao'
import { abrirLoja, equipeDoMes, metaDoMes, ultimasVendas, vendasPorDia } from '../banco/consultas'
import { DiaADia } from '../componentes/DiaADia'
import { Equipe } from '../componentes/Equipe'
import { Fita } from '../componentes/Fita'
import { MudarMeta } from '../componentes/MudarMeta'
import { NovaVenda } from '../componentes/NovaVenda'
import { UltimasVendas } from '../componentes/UltimasVendas'
import { diaPorExtenso, hojeNaLoja, mesAnterior, mesDe, nomeDoMes } from '../dominio/dias'
import { emReais } from '../dominio/dinheiro'
import { manchete } from '../dominio/frases'
import { andamento } from '../dominio/metas'
import { lojaDoVisitante } from './loja'

export default async function Pagina({ searchParams }: { searchParams: Promise<{ mes?: string | string[] }> }) {
  const loja = await lojaDoVisitante()
  if (!loja) throw new Error('Visita sem loja: o proxy não rodou.')

  const hoje = hojeNaLoja()
  const mesAtual = mesDe(hoje)
  const passado = mesAnterior(mesAtual)
  const mes = (await searchParams).mes === passado ? passado : mesAtual
  const ehAtual = mes === mesAtual

  const db = await banco()
  await abrirLoja(db, loja, hoje)
  const [meta, vendas, equipe, ultimas] = await Promise.all([
    metaDoMes(db, loja, mes),
    vendasPorDia(db, loja, mes),
    equipeDoMes(db, loja, mes, hoje),
    ultimasVendas(db, loja, mes),
  ])
  if (meta === null) notFound()

  const a = andamento(meta, vendas, mes, hoje)
  const { titulo, apoio } = manchete(a, mes, hoje)

  return (
    <div className="pagina">
      <header className="topo">
        <p className="marca">Na Medida</p>
        <nav aria-label="Mês">
          <Link href={`/?mes=${passado}`} aria-current={ehAtual ? undefined : 'page'}>{nomeDoMes(passado)}</Link>
          <Link href="/" aria-current={ehAtual ? 'page' : undefined}>{nomeDoMes(mesAtual)}</Link>
        </nav>
      </header>

      <main>
        <section className="situacao">
          {ehAtual && <p className="data">{diaPorExtenso(hoje)}</p>}
          <h1>{titulo}</h1>
          <p className="apoio">{apoio}</p>
          <Fita andamento={a} />
          {ehAtual && (
            <div className="rodape-fita">
              {a.previsao !== null && a.estado !== 'batida' && <p>Neste ritmo, o mês termina em <b>{emReais(a.previsao)}</b>.</p>}
              <MudarMeta key={meta} meta={meta} />
            </div>
          )}
        </section>

        <div className={ehAtual ? 'colunas' : 'colunas passado'}>
          <div className="principal">
            <DiaADia meta={meta} vendas={vendas} mes={mes} hoje={hoje} />
            <Equipe equipe={equipe} meta={meta} mostrarHoje={ehAtual} />
          </div>
          <div className="lateral">
            {ehAtual && <NovaVenda vendedores={equipe.map(({ id, nome }) => ({ id, nome })).sort((x, y) => x.nome.localeCompare(y.nome))} hoje={hoje} />}
            <UltimasVendas vendas={ultimas} podeApagar={ehAtual} />
          </div>
        </div>
      </main>

      <footer>Loja, pessoas e vendas são inventadas. O que você registrar só aparece para você e some depois de 7 dias.</footer>
    </div>
  )
}
