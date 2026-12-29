import { diaValido, mesDe } from './dias'
import { emReais, lerReais } from './dinheiro'
import { ehId } from './visitante'

export const VALOR_MAXIMO = 5_000_000
export const META_MAXIMA = 1_000_000_000

export interface VendaLida { vendedorId: string; dia: string; valor: number; pecas: number }
export type Erros = Partial<Record<'vendedor' | 'dia' | 'valor' | 'pecas', string>>

const texto = (dados: FormData, campo: string) => {
  const valor = dados.get(campo)
  return typeof valor === 'string' ? valor.trim() : ''
}

/** O navegador também confere, mas quem chama a ação direto pula o navegador. Por isso tudo é conferido aqui. */
export function lerVenda(dados: FormData, hoje: string): { venda: VendaLida } | { erros: Erros } {
  const erros: Erros = {}
  const vendedorId = texto(dados, 'vendedor')
  if (!ehId(vendedorId)) erros.vendedor = 'Escolha quem vendeu.'

  const dia = texto(dados, 'dia')
  if (!diaValido(dia)) erros.dia = 'Escolha o dia da venda.'
  else if (dia > hoje) erros.dia = 'Esse dia ainda não chegou.'
  else if (mesDe(dia) !== mesDe(hoje)) erros.dia = 'Só dá para registrar vendas do mês atual.'

  const valor = lerReais(texto(dados, 'valor'))
  if (!valor) erros.valor = 'Escreva o valor da venda, como 189,90.'
  else if (valor > VALOR_MAXIMO) erros.valor = `O máximo por venda é ${emReais(VALOR_MAXIMO)}.`

  const pecas = Number(texto(dados, 'pecas') || NaN)
  if (!Number.isInteger(pecas) || pecas < 1 || pecas > 99) erros.pecas = 'Use um número de 1 a 99.'

  if (Object.keys(erros).length > 0) return { erros }
  return { venda: { vendedorId, dia, valor: valor!, pecas } }
}

export function lerMeta(dados: FormData): { meta: number } | { erro: string } {
  const meta = lerReais(texto(dados, 'meta'))
  if (!meta) return { erro: 'Escreva a meta em reais, como 60.000.' }
  if (meta > META_MAXIMA) return { erro: `A meta máxima é ${emReais(META_MAXIMA)}.` }
  return { meta }
}
