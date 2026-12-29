import { expect, it } from 'vitest'
import { diasDoMes, hojeNaLoja, mesAnterior, mesValido, peso, proximoDiaAberto } from './dias'

it('usa o horário de São Paulo, não o do servidor', () => {
  // 1h30 do dia 23 em Londres ainda é 22h30 do dia 22 na loja.
  expect(hojeNaLoja(new Date('2026-12-23T01:30:00Z'))).toBe('2026-12-22')
})

it('conta os dias de cada mês', () => {
  expect(diasDoMes('2026-12')).toHaveLength(31)
  expect(diasDoMes('2028-02').at(-1)).toBe('2028-02-29')
})

it('volta de janeiro para dezembro do ano anterior', () => expect(mesAnterior('2027-01')).toBe('2026-12'))

it('recusa mês que não existe', () => {
  expect(mesValido('2026-12')).toBe(true)
  expect(mesValido('2026-13')).toBe(false)
  expect(mesValido("2026-12' or 1=1")).toBe(false)
})

it('dá mais peso para sexta e sábado e fecha domingo e Natal', () => {
  expect(peso('2026-12-22')).toBe(1)
  expect(peso('2026-12-18')).toBeGreaterThan(1)
  expect(peso('2026-12-19')).toBeGreaterThan(peso('2026-12-18'))
  expect(peso('2026-12-20')).toBe(0)
  expect(peso('2026-12-25')).toBe(0)
})

it('acha o próximo dia aberto, mesmo no mês seguinte', () => {
  expect(proximoDiaAberto('2026-12-25')).toBe('2026-12-26')
  expect(proximoDiaAberto('2026-12-31')).toBe('2027-01-02')
})
