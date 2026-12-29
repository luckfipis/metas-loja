'use server'

import { revalidatePath } from 'next/cache'
import { banco } from '../banco/conexao'
import * as consultas from '../banco/consultas'
import { hojeNaLoja, mesDe } from '../dominio/dias'
import { emReais } from '../dominio/dinheiro'
import { lerMeta, lerVenda, type Erros } from '../dominio/formularios'
import { ehId } from '../dominio/visitante'
import { lojaDoVisitante } from './loja'

export interface Resposta {
  /** Muda a cada envio, para o formulário saber que chegou resposta nova. */
  vez: number
  erros?: Erros
  aviso?: string
  sucesso?: string
}

const SEM_LOJA = 'Sua visita expirou. Recarregue a página.'
const FALHOU = 'Não deu para salvar agora. Tente de novo.'

export async function registrarVenda(anterior: Resposta, dados: FormData): Promise<Resposta> {
  const vez = anterior.vez + 1
  const loja = await lojaDoVisitante()
  if (!loja) return { vez, aviso: SEM_LOJA }

  const lida = lerVenda(dados, hojeNaLoja())
  if ('erros' in lida) return { vez, erros: lida.erros }
  try {
    const gravou = await consultas.registrarVenda(await banco(), loja, lida.venda)
    if (!gravou) return { vez, aviso: 'A venda não foi salva. Recarregue a página e tente de novo.' }
  } catch (erro) {
    console.error('registrarVenda:', erro)
    return { vez, aviso: FALHOU }
  }
  revalidatePath('/')
  return { vez, sucesso: `Venda de ${emReais(lida.venda.valor, true)} registrada.` }
}

export async function mudarMeta(anterior: Resposta, dados: FormData): Promise<Resposta> {
  const vez = anterior.vez + 1
  const loja = await lojaDoVisitante()
  if (!loja) return { vez, aviso: SEM_LOJA }

  const lida = lerMeta(dados)
  if ('erro' in lida) return { vez, aviso: lida.erro }
  try {
    await consultas.mudarMeta(await banco(), loja, mesDe(hojeNaLoja()), lida.meta)
  } catch (erro) {
    console.error('mudarMeta:', erro)
    return { vez, aviso: FALHOU }
  }
  revalidatePath('/')
  return { vez, sucesso: 'Meta atualizada.' }
}

export async function apagarVenda(id: string): Promise<{ aviso?: string }> {
  const loja = await lojaDoVisitante()
  if (!loja || !ehId(id)) return { aviso: SEM_LOJA }
  try {
    await consultas.apagarVenda(await banco(), loja, id)
  } catch (erro) {
    console.error('apagarVenda:', erro)
    return { aviso: 'Não deu para apagar. Tente de novo.' }
  }
  revalidatePath('/')
  return {}
}
