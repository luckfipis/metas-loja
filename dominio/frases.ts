import { diaPorExtenso, nomeDoMes, proximoDiaAberto } from './dias'
import { emReais } from './dinheiro'
import type { Andamento } from './metas'

const inteiro = (centavos: number) => Math.round(centavos / 100) * 100

/** A frase do topo: o que a pessoa que acabou de abrir a loja precisa saber. */
export function manchete(a: Andamento, mes: string, hoje: string): { titulo: string; apoio: string } {
  switch (a.estado) {
    case 'batida': {
      const sobra = a.vendido - a.meta
      return {
        titulo: `Meta de ${nomeDoMes(mes)} batida`,
        apoio: sobra > 0 ? `A loja vendeu ${emReais(sobra)} além da meta.` : 'A loja vendeu exatamente o combinado.',
      }
    }
    case 'nao-batida':
      return { titulo: `Faltaram ${emReais(a.faltaNoMes)} em ${nomeDoMes(mes)}`, apoio: `A loja chegou a ${porcento(a)} da meta.` }
    case 'fechada':
      return {
        titulo: 'Hoje a loja está fechada',
        apoio: `Faltam ${emReais(a.faltaNoMes)} no mês. A loja reabre ${diaPorExtenso(proximoDiaAberto(hoje))}.`,
      }
    case 'dia-batido':
      return { titulo: 'Meta de hoje batida', apoio: `O que entrar agora diminui a meta dos próximos dias. ${ritmo(a)}` }
    case 'falta': {
      // Subtrai os valores já arredondados. Senão a frase diria que 2.717 menos 1.160 dá 1.558.
      const falta = Math.max(100, inteiro(a.metaDeHoje) - inteiro(a.vendidoHoje))
      return {
        titulo: `Faltam ${emReais(falta)} para a meta de hoje`,
        apoio: `A meta de hoje é ${emReais(a.metaDeHoje)} e já entraram ${emReais(a.vendidoHoje)}. ${ritmo(a)}`,
      }
    }
  }
}

/** Arredonda para baixo: 99,9% não pode aparecer como 100% com a meta em aberto. */
export const porcento = (a: Andamento) => `${Math.floor((a.vendido / a.meta) * 100)}%`

function ritmo(a: Andamento): string {
  if (a.previsao === null) return ''
  if (Math.abs(a.diferenca) < a.meta * 0.005) return 'Até ontem, o mês estava no ritmo certo.'
  return a.diferenca < 0
    ? `Até ontem, o mês estava ${emReais(-a.diferenca)} atrás do plano.`
    : `Até ontem, o mês estava ${emReais(a.diferenca)} à frente do plano.`
}
