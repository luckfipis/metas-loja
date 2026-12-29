import { describe, expect, it } from 'vitest'
import { emReais, lerReais } from './dinheiro'

describe('lerReais', () => {
  it.each([
    ['189,90', 18990],
    ['189.90', 18990],
    ['1.234,56', 123456],
    ['R$ 1.500', 150000],
    ['1500', 150000],
    ['0,5', 50],
  ])('entende %s', (texto, centavos) => expect(lerReais(texto)).toBe(centavos))

  it.each(['', 'abc', '-10', '1,234', '12,3,4', '1.23.456'])('recusa "%s"', (texto) => expect(lerReais(texto)).toBeNull())
})

it('mostra sem centavos quando a conta é uma estimativa', () => {
  expect(emReais(123456)).toBe('R$ 1.235')
  expect(emReais(123456, true)).toBe('R$ 1.234,56')
})
