import { expect, it } from 'vitest'
import { lerMeta, lerVenda } from './formularios'

const HOJE = '2026-12-22'
const certo = { vendedor: '7b0e2f0c-3f55-4c0a-9d0a-0c5b7a1f2e11', dia: HOJE, valor: '189,90', pecas: '2' }
const form = (campos: Record<string, string>) => {
  const dados = new FormData()
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor)
  return dados
}

it('aceita uma venda certa', () => {
  expect(lerVenda(form(certo), HOJE)).toEqual({ venda: { vendedorId: certo.vendedor, dia: HOJE, valor: 18990, pecas: 2 } })
})

it.each([
  ['vendedor', "1' or '1'='1"],
  ['dia', '2026-12-23'],
  ['dia', '2026-11-30'],
  ['dia', '2026-02-31'],
  ['valor', '0'],
  ['valor', '-50'],
  ['valor', '50.000,01'],
  ['pecas', '0'],
  ['pecas', '1.5'],
  ['pecas', ''],
])('recusa %s = "%s" e diz em qual campo', (campo, valor) => {
  const resposta = lerVenda(form({ ...certo, [campo]: valor }), HOJE)
  expect('erros' in resposta && Object.keys(resposta.erros)).toEqual([campo])
})

it('formulário vazio mostra todos os erros de uma vez', () => {
  const resposta = lerVenda(new FormData(), HOJE)
  expect('erros' in resposta && Object.keys(resposta.erros)).toHaveLength(4)
})

it('confere a meta', () => {
  expect(lerMeta(form({ meta: '60.000' }))).toEqual({ meta: 6_000_000 })
  expect(lerMeta(form({ meta: '0' }))).toHaveProperty('erro')
  expect(lerMeta(form({ meta: '99999999999' }))).toHaveProperty('erro')
})
