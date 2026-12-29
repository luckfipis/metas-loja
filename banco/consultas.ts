import { metaDeExemplo, VENDEDORES, vendasDeExemplo } from './exemplo'
import { mesAnterior, mesDe } from '../dominio/dias'
import type { VendasPorDia } from '../dominio/metas'

/** O que o pg (no ar) e o PGlite (no computador e nos testes) têm em comum. */
export interface Banco {
  query<L>(sql: string, parametros?: unknown[]): Promise<{ rows: L[] }>
}

export interface Vendedor {
  id: string
  nome: string
  vendido: number
  vendidoHoje: number
  atendimentos: number
  pecas: number
}

export interface Venda {
  id: string
  vendedor: string
  dia: string
  valor: number
  pecas: number
}

export const LIMITE_DE_VENDAS = 2000
const DIAS_GUARDADOS = 7

/**
 * Cria a loja de exemplo na primeira visita. É um comando só, então ou entra tudo ou não entra nada,
 * e duas abas abertas ao mesmo tempo não criam vendas em dobro.
 */
export async function abrirLoja(banco: Banco, loja: string, hoje: string): Promise<void> {
  const { rows } = await banco.query('select 1 from lojas where id = $1', [loja])
  if (rows.length > 0) return

  await banco.query(`delete from lojas where criada_em < now() - make_interval(days => $1::int)`, [DIAS_GUARDADOS])
  const mes = mesDe(hoje)
  const metas = [mesAnterior(mes), mes].map((m) => ({ mes: `${m}-01`, valor: metaDeExemplo(m) }))
  await banco.query(
    `with nova as (
       insert into lojas (id) values ($1) on conflict do nothing returning id
     ), equipe as (
       insert into vendedores (loja_id, nome)
       select nova.id, nome from nova, jsonb_array_elements_text($2::text::jsonb) as nome
       returning id, loja_id, nome
     ), novas_metas as (
       insert into metas (loja_id, mes, valor_centavos)
       select nova.id, m.mes, m.valor from nova, jsonb_to_recordset($3::text::jsonb) as m (mes date, valor bigint)
     )
     insert into vendas (loja_id, vendedor_id, dia, valor_centavos, pecas)
     select equipe.loja_id, equipe.id, v.dia, v.valor, v.pecas
     from jsonb_to_recordset($4::text::jsonb) as v (vendedor text, dia date, valor int, pecas int)
     join equipe on equipe.nome = v.vendedor`,
    [loja, JSON.stringify(VENDEDORES), JSON.stringify(metas), JSON.stringify(vendasDeExemplo(hoje))],
  )
}

/** Se o mês ainda não tem meta, vale a última definida. */
export async function metaDoMes(banco: Banco, loja: string, mes: string): Promise<number | null> {
  const { rows } = await banco.query<{ valor: number }>(
    `select valor_centavos::float8 as valor from metas
     where loja_id = $1 and mes <= $2::text::date order by mes desc limit 1`,
    [loja, `${mes}-01`],
  )
  return rows[0]?.valor ?? null
}

export async function vendasPorDia(banco: Banco, loja: string, mes: string): Promise<VendasPorDia> {
  const { rows } = await banco.query<{ dia: string; total: number }>(
    `select to_char(dia, 'YYYY-MM-DD') as dia, sum(valor_centavos)::float8 as total
     from vendas
     where loja_id = $1 and dia >= $2::text::date and dia < $2::text::date + interval '1 month'
     group by dia`,
    [loja, `${mes}-01`],
  )
  return Object.fromEntries(rows.map((linha) => [linha.dia, linha.total]))
}

/** O left join mantém na lista quem ainda não vendeu no mês. */
export async function equipeDoMes(banco: Banco, loja: string, mes: string, hoje: string): Promise<Vendedor[]> {
  const { rows } = await banco.query<Vendedor>(
    `select p.id, p.nome,
       coalesce(sum(v.valor_centavos), 0)::float8 as vendido,
       coalesce(sum(v.valor_centavos) filter (where v.dia = $3::text::date), 0)::float8 as "vendidoHoje",
       count(v.id)::int as atendimentos,
       coalesce(sum(v.pecas), 0)::int as pecas
     from vendedores p
     left join vendas v on v.vendedor_id = p.id
       and v.dia >= $2::text::date and v.dia < $2::text::date + interval '1 month'
     where p.loja_id = $1
     group by p.id, p.nome
     order by vendido desc, p.nome`,
    [loja, `${mes}-01`, hoje],
  )
  return rows
}

export async function ultimasVendas(banco: Banco, loja: string, mes: string, quantas = 6): Promise<Venda[]> {
  const { rows } = await banco.query<Venda>(
    `select v.id, p.nome as vendedor, to_char(v.dia, 'YYYY-MM-DD') as dia, v.valor_centavos as valor, v.pecas
     from vendas v join vendedores p on p.id = v.vendedor_id
     where v.loja_id = $1 and v.dia >= $2::text::date and v.dia < $2::text::date + interval '1 month'
     order by v.dia desc, v.criada_em desc, v.id limit $3::int`,
    [loja, `${mes}-01`, quantas],
  )
  return rows
}

/** Só grava se o vendedor for desta loja. Devolve falso quando nada foi gravado. */
export async function registrarVenda(
  banco: Banco,
  loja: string,
  venda: { vendedorId: string; dia: string; valor: number; pecas: number },
): Promise<boolean> {
  const { rows } = await banco.query(
    `insert into vendas (loja_id, vendedor_id, dia, valor_centavos, pecas)
     select loja_id, id, $3::text::date, $4::int, $5::int from vendedores
     where id = $2 and loja_id = $1 and (select count(*) from vendas where loja_id = $1) < $6::int
     returning id`,
    [loja, venda.vendedorId, venda.dia, venda.valor, venda.pecas, LIMITE_DE_VENDAS],
  )
  return rows.length === 1
}

export async function apagarVenda(banco: Banco, loja: string, id: string): Promise<boolean> {
  const { rows } = await banco.query('delete from vendas where id = $2 and loja_id = $1 returning id', [loja, id])
  return rows.length === 1
}

export async function mudarMeta(banco: Banco, loja: string, mes: string, valor: number): Promise<void> {
  await banco.query(
    `insert into metas (loja_id, mes, valor_centavos)
     select id, $2::text::date, $3::bigint from lojas where id = $1
     on conflict (loja_id, mes) do update set valor_centavos = excluded.valor_centavos`,
    [loja, `${mes}-01`, valor],
  )
}
