import { diasDoMes, mesAnterior, mesDe } from '../dominio/dias'
import { planoDoDia } from '../dominio/metas'

export interface VendaDeExemplo {
  vendedor: string
  dia: string
  valor: number
  pecas: number
}

export const VENDEDORES = ['Bruna', 'Caio', 'Dandara', 'Rafael']
const TICKET = 24_000

export const metaDeExemplo = (mes: string) => (mes.endsWith('-12') ? 7_200_000 : 6_000_000)

/** Sorteio com semente: parece aleatório, mas dá sempre o mesmo resultado, então dá para testar. */
function sorteio(semente: number) {
  let estado = semente
  return () => {
    estado = (estado * 48271) % 2147483647
    return estado / 2147483647
  }
}

/** O mês passado bateu a meta. O atual está um pouco atrasado, que é quando o painel mais ajuda. */
export function vendasDeExemplo(hoje: string): VendaDeExemplo[] {
  const mesAtual = mesDe(hoje)
  const sortear = sorteio(20261223)
  const vendas: VendaDeExemplo[] = []

  for (const [mes, ritmo] of [[mesAnterior(mesAtual), 1.04], [mesAtual, 0.93]] as const) {
    for (const dia of diasDoMes(mes)) {
      if (dia > hoje) break
      const parteDoDia = dia === hoje ? 0.4 : 1
      const alvo = planoDoDia(metaDeExemplo(mes), dia) * ritmo * parteDoDia * (0.75 + sortear() * 0.5)
      const quantas = Math.round(alvo / TICKET)
      for (let i = 0; i < quantas; i++) {
        // O expoente puxa o sorteio para o começo da lista: uns vendem mais que outros.
        const vendedor = VENDEDORES[Math.floor(sortear() ** 1.15 * VENDEDORES.length)]!
        const valor = Math.round(((alvo / quantas) * (0.45 + sortear() * 1.1)) / 1000) * 1000 - 10
        vendas.push({ vendedor, dia, valor: Math.max(3990, valor), pecas: 1 + Math.floor(valor / 13_000) })
      }
    }
  }
  return vendas
}
