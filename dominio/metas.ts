import { diasDoMes, mesDe, peso } from './dias'

/** Vendas de cada dia, em centavos. Dia sem venda não aparece. */
export type VendasPorDia = Record<string, number>

export type Estado = 'falta' | 'dia-batido' | 'fechada' | 'batida' | 'nao-batida'

export interface Andamento {
  estado: Estado
  meta: number
  vendido: number
  faltaNoMes: number
  vendidoHoje: number
  /** Já inclui a parte de hoje do que ficou atrasado. */
  metaDeHoje: number
  faltaHoje: number
  /** Vendido até ontem menos o plano até ontem. Positivo quando a loja está adiantada. */
  diferenca: number
  /** Como o mês termina se continuar no ritmo atual. Nulo quando ainda não há base. */
  previsao: number | null
}

const somar = (dias: string[], valor: (dia: string) => number) => dias.reduce((total, dia) => total + valor(dia), 0)

/** A fatia da meta que cabe a um dia, antes de qualquer atraso. */
export function planoDoDia(meta: number, dia: string): number {
  return (meta * peso(dia)) / somar(diasDoMes(mesDe(dia)), peso)
}

export function andamento(meta: number, vendas: VendasPorDia, mes: string, hoje: string): Andamento {
  const dias = diasDoMes(mes)
  const passados = dias.filter((dia) => dia < hoje)
  const restantes = dias.filter((dia) => dia >= hoje)
  const vendaDe = (dia: string) => vendas[dia] ?? 0

  const vendido = somar(dias, vendaDe)
  const ateOntem = somar(passados, vendaDe)
  const encerrado = restantes.length === 0
  const vendidoHoje = encerrado ? 0 : vendaDe(hoje)

  const pesoPassado = somar(passados, peso)
  const pesoRestante = somar(restantes, peso)
  const pesoDeHoje = encerrado ? 0 : peso(hoje)
  const planejado = (meta * pesoPassado) / (pesoPassado + pesoRestante)

  // Usa o que faltava ontem à noite. Se usasse o que falta agora, a meta de hoje mudaria a cada venda.
  const metaDeHoje = pesoDeHoje === 0 ? 0 : Math.ceil((Math.max(0, meta - ateOntem) * pesoDeHoje) / pesoRestante)
  const faltaHoje = Math.max(0, metaDeHoje - vendidoHoje)

  const estado: Estado =
    vendido >= meta ? 'batida' : encerrado ? 'nao-batida' : pesoDeHoje === 0 ? 'fechada' : faltaHoje === 0 ? 'dia-batido' : 'falta'

  return {
    estado,
    meta,
    vendido,
    faltaNoMes: Math.max(0, meta - vendido),
    vendidoHoje,
    metaDeHoje,
    faltaHoje,
    diferenca: ateOntem - planejado,
    previsao: encerrado || pesoPassado === 0 ? null : Math.max(vendido, (ateOntem / pesoPassado) * (pesoPassado + pesoRestante)),
  }
}
