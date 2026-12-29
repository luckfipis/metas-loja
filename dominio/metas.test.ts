import { describe, expect, it } from 'vitest'
import { diasDoMes, peso } from './dias'
import { andamento, planoDoDia } from './metas'

const mes = '2026-12'
const meta = 7_200_000
const vender = (dia: string, valor: number) => ({ [dia]: valor })
const noPlano = (ate: string, fator = 1) =>
  Object.fromEntries(diasDoMes(mes).filter((d) => d < ate).map((d) => [d, planoDoDia(meta, d) * fator]))

describe('plano', () => {
  it('soma a meta do mês inteiro', () => {
    const soma = diasDoMes(mes).reduce((t, d) => t + planoDoDia(meta, d), 0)
    expect(soma).toBeCloseTo(meta, 2)
  })
  it('pede mais no sábado que na terça', () => {
    expect(planoDoDia(meta, '2026-12-19')).toBeGreaterThan(planoDoDia(meta, '2026-12-22'))
  })
})

describe('andamento', () => {
  it('no primeiro dia não faz previsão', () => {
    const a = andamento(meta, {}, mes, '2026-12-01')
    expect(a.previsao).toBeNull()
    expect(a.estado).toBe('falta')
    expect(a.metaDeHoje).toBe(Math.ceil(planoDoDia(meta, '2026-12-01')))
  })

  it('quem está no plano segue com a meta normal do dia', () => {
    const a = andamento(meta, noPlano('2026-12-22'), mes, '2026-12-22')
    expect(a.diferenca).toBeCloseTo(0, 0)
    expect(a.metaDeHoje).toBeCloseTo(planoDoDia(meta, '2026-12-22'), -1)
    expect(a.previsao).toBeCloseTo(meta, -1)
  })

  it('o atraso é dividido entre os dias que faltam', () => {
    const a = andamento(meta, noPlano('2026-12-22', 0.8), mes, '2026-12-22')
    expect(a.diferenca).toBeLessThan(0)
    expect(a.metaDeHoje).toBeGreaterThan(planoDoDia(meta, '2026-12-22'))
    expect(a.previsao).toBeCloseTo(meta * 0.8, -1)
  })

  it('a meta de hoje não muda enquanto as vendas entram', () => {
    const antes = noPlano('2026-12-22')
    const vazio = andamento(meta, antes, mes, '2026-12-22')
    const comVenda = andamento(meta, { ...antes, ...vender('2026-12-22', 50_000) }, mes, '2026-12-22')
    expect(comVenda.metaDeHoje).toBe(vazio.metaDeHoje)
    expect(comVenda.faltaHoje).toBe(vazio.faltaHoje - 50_000)
  })

  it('avisa quando a meta do dia foi batida', () => {
    const a = andamento(meta, { ...noPlano('2026-12-22'), ...vender('2026-12-22', 900_000) }, mes, '2026-12-22')
    expect(a.estado).toBe('dia-batido')
    expect(a.faltaHoje).toBe(0)
  })

  it('não cobra venda com a loja fechada', () => {
    const a = andamento(meta, noPlano('2026-12-25'), mes, '2026-12-25')
    expect(a.estado).toBe('fechada')
    expect(a.metaDeHoje).toBe(0)
  })

  it('reconhece a meta do mês batida', () => {
    expect(andamento(meta, vender('2026-12-05', meta), mes, '2026-12-22').estado).toBe('batida')
  })

  it('mês encerrado mostra o resultado, sem meta do dia', () => {
    const a = andamento(meta, vender('2026-12-05', meta - 1), mes, '2027-01-02')
    expect(a.estado).toBe('nao-batida')
    expect(a.metaDeHoje).toBe(0)
    expect(a.previsao).toBeNull()
  })
})

it('sábado vale mais que os outros dias na conta', () => expect(peso('2026-12-19')).toBe(1.8))
