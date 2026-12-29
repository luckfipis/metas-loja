import { expect, it } from 'vitest'
import { diasDoMes } from './dias'
import { manchete, porcento } from './frases'
import { andamento, planoDoDia } from './metas'

const META = 7_200_000
const ate = (dia: string, fator: number) =>
  Object.fromEntries(diasDoMes('2026-12').filter((d) => d < dia).map((d) => [d, planoDoDia(META, d) * fator]))
const frase = (vendas: Record<string, number>, hoje: string) => manchete(andamento(META, vendas, '2026-12', hoje), '2026-12', hoje)

it('com atraso, diz quanto falta hoje e quanto o mês está atrás', () => {
  const { titulo, apoio } = frase(ate('2026-12-22', 0.9), '2026-12-22')
  expect(titulo).toMatch(/^Faltam R\$ [\d.]+ para a meta de hoje$/)
  expect(apoio).toMatch(/atrás do plano/)
})
it('no primeiro dia não fala de ritmo', () => expect(frase({}, '2026-12-01').apoio).not.toMatch(/Até ontem/))
it('no Natal, diz quando a loja reabre', () => {
  expect(frase(ate('2026-12-25', 0.9), '2026-12-25').apoio).toContain('sábado, 26 de dezembro')
})
it('mês encerrado por um centavo não vira 100%', () => {
  const a = andamento(META, { '2026-12-05': META - 1 }, '2026-12', '2027-01-04')
  expect(porcento(a)).toBe('99%')
  expect(manchete(a, '2026-12', '2027-01-04').titulo).toContain('em dezembro')
})
it('os três valores da frase fecham a conta para quem lê', () => {
  for (let centavos = 0; centavos < 200; centavos += 7) {
    const { titulo, apoio } = frase({ ...ate('2026-12-22', 0.9), '2026-12-22': 116_000 + centavos }, '2026-12-22')
    const [falta, meta, entrou] = `${titulo} ${apoio}`.match(/R\$ [\d.]+/g)!.map((v) => Number(v.replace(/\D/g, '')))
    expect(meta! - entrou!).toBe(falta)
  }
})
