import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Banco } from './consultas'

async function conectar(): Promise<Banco> {
  const endereco = process.env.DATABASE_URL
  if (endereco) {
    const { Pool } = await import('pg')
    const pool = new Pool({ connectionString: endereco, max: 5 })
    pool.on('error', (erro) => console.error('Conexão parada com o banco caiu:', erro.message))
    return pool as unknown as Banco
  }
  // Na Vercel cada cópia do site teria um banco em memória diferente, e as vendas sumiriam.
  if (process.env.VERCEL) throw new Error('Falta configurar DATABASE_URL.')
  const { PGlite } = await import('@electric-sql/pglite')
  const banco = new PGlite()
  await banco.exec(await readFile(path.join(process.cwd(), 'banco', 'esquema.sql'), 'utf8'))
  return banco
}

// No desenvolvimento, o Next recarrega este arquivo a cada mudança. O global evita abrir outro banco.
const global_ = globalThis as unknown as { banco?: Promise<Banco> }

export function banco(): Promise<Banco> {
  global_.banco ??= conectar().catch((erro) => {
    delete global_.banco // para a próxima visita tentar de novo
    throw erro
  })
  return global_.banco
}
