import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  abrirLoja, apagarVenda, equipeDoMes, metaDoMes, mudarMeta, registrarVenda, ultimasVendas, vendasPorDia,
} from './consultas'
import { andamento } from '../dominio/metas'

// PGlite é o Postgres de verdade rodando dentro do Node. O SQL testado aqui é o mesmo que vai para o ar.
const HOJE = '2026-12-22'
const MES = '2026-12'
let banco: PGlite
let loja: string

const total = (vendas: Record<string, number>) => Object.values(vendas).reduce((a, b) => a + b, 0)

beforeAll(async () => {
  banco = new PGlite()
  await banco.exec(readFileSync('banco/esquema.sql', 'utf8'))
})
beforeEach(async () => {
  loja = crypto.randomUUID()
  await abrirLoja(banco, loja, HOJE)
})

describe('abrir loja', () => {
  it('cria mês passado com meta batida e mês atual em andamento', async () => {
    const passado = andamento((await metaDoMes(banco, loja, '2026-11'))!, await vendasPorDia(banco, loja, '2026-11'), '2026-11', HOJE)
    const atual = andamento((await metaDoMes(banco, loja, MES))!, await vendasPorDia(banco, loja, MES), MES, HOJE)
    expect(passado.estado).toBe('batida')
    expect(atual.estado).toBe('falta')
    expect(atual.diferenca).toBeLessThan(0)
  })

  it('abrir de novo, até ao mesmo tempo, não duplica as vendas', async () => {
    const nova = crypto.randomUUID()
    await Promise.all([abrirLoja(banco, nova, HOJE), abrirLoja(banco, nova, HOJE), abrirLoja(banco, nova, HOJE)])
    expect(total(await vendasPorDia(banco, nova, MES))).toBe(total(await vendasPorDia(banco, loja, MES)))
  })

  it.each(['2026-12-01', '2027-01-01', '2028-02-29', '2027-03-07'])('funciona no dia %s', async (dia) => {
    const nova = crypto.randomUUID()
    await abrirLoja(banco, nova, dia)
    expect(await equipeDoMes(banco, nova, dia.slice(0, 7), dia)).toHaveLength(4)
  })

  it('apaga lojas de visitantes antigos', async () => {
    await banco.query(`update lojas set criada_em = now() - interval '8 days' where id = $1`, [loja])
    await abrirLoja(banco, crypto.randomUUID(), HOJE)
    expect(await metaDoMes(banco, loja, MES)).toBeNull()
    expect(await vendasPorDia(banco, loja, MES)).toEqual({})
  })
})

describe('vendas', () => {
  it('registrar soma no dia e no vendedor', async () => {
    const antes = await vendasPorDia(banco, loja, MES)
    const [pessoa] = await equipeDoMes(banco, loja, MES, HOJE)
    expect(await registrarVenda(banco, loja, { vendedorId: pessoa!.id, dia: HOJE, valor: 18990, pecas: 2 })).toBe(true)

    expect((await vendasPorDia(banco, loja, MES))[HOJE]).toBe((antes[HOJE] ?? 0) + 18990)
    const depois = (await equipeDoMes(banco, loja, MES, HOJE)).find((p) => p.id === pessoa!.id)!
    expect(depois.vendidoHoje).toBe(pessoa!.vendidoHoje + 18990)
    expect(depois.atendimentos).toBe(pessoa!.atendimentos + 1)
    expect(depois.pecas).toBe(pessoa!.pecas + 2)
    expect((await ultimasVendas(banco, loja, MES))[0]).toMatchObject({ vendedor: pessoa!.nome, dia: HOJE, valor: 18990, pecas: 2 })
  })

  it('a soma da equipe é igual à soma dos dias', async () => {
    const equipe = await equipeDoMes(banco, loja, MES, HOJE)
    expect(equipe.reduce((t, p) => t + p.vendido, 0)).toBe(total(await vendasPorDia(banco, loja, MES)))
  })

  it('quem não vendeu continua na lista, com zero', async () => {
    const equipe = await equipeDoMes(banco, loja, '2026-06', HOJE)
    expect(equipe.map((p) => p.vendido)).toEqual([0, 0, 0, 0])
  })

  it('o último dia do mês entra e o primeiro do mês seguinte não', async () => {
    const [pessoa] = await equipeDoMes(banco, loja, MES, HOJE)
    await registrarVenda(banco, loja, { vendedorId: pessoa!.id, dia: '2026-12-31', valor: 100, pecas: 1 })
    await registrarVenda(banco, loja, { vendedorId: pessoa!.id, dia: '2027-01-01', valor: 777, pecas: 1 })
    const vendas = await vendasPorDia(banco, loja, MES)
    expect(vendas['2026-12-31']).toBe(100)
    expect(vendas['2027-01-01']).toBeUndefined()
  })
})

describe('uma loja não mexe na outra', () => {
  it('recusa venda com vendedor de outra loja', async () => {
    const outra = crypto.randomUUID()
    await abrirLoja(banco, outra, HOJE)
    const [pessoa] = await equipeDoMes(banco, outra, MES, HOJE)
    expect(await registrarVenda(banco, loja, { vendedorId: pessoa!.id, dia: HOJE, valor: 100, pecas: 1 })).toBe(false)
    // Mesmo se alguém errar a consulta um dia, o próprio banco recusa.
    await expect(
      banco.query(`insert into vendas (loja_id, vendedor_id, dia, valor_centavos, pecas) values ($1, $2, '2026-12-22', 100, 1)`, [loja, pessoa!.id]),
    ).rejects.toThrow(/foreign key/)
  })

  it('não apaga a venda de outra loja', async () => {
    const outra = crypto.randomUUID()
    await abrirLoja(banco, outra, HOJE)
    const [venda] = await ultimasVendas(banco, outra, MES)
    expect(await apagarVenda(banco, loja, venda!.id)).toBe(false)
    expect(await apagarVenda(banco, outra, venda!.id)).toBe(true)
  })
})

describe('meta', () => {
  it('troca a meta do mês sem mudar a do mês passado', async () => {
    await mudarMeta(banco, loja, MES, 9_000_000)
    expect(await metaDoMes(banco, loja, MES)).toBe(9_000_000)
    expect(await metaDoMes(banco, loja, '2026-11')).toBe(6_000_000)
  })
  it('mês novo começa com a última meta', async () => expect(await metaDoMes(banco, loja, '2027-01')).toBe(7_200_000))
})
