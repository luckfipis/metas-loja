// Cria as tabelas no Postgres de DATABASE_URL. Roda antes de cada build e pode repetir sem problema.
import { readFileSync } from 'node:fs'
import pg from 'pg'

const endereco = process.env.DATABASE_URL
if (!endereco && process.env.VERCEL) {
  // Melhor parar aqui do que publicar um site que só mostra erro.
  console.error('Falta DATABASE_URL. Conecte um banco ao projeto em Storage e publique de novo.')
  process.exitCode = 1
} else if (!endereco) {
  console.log('Sem DATABASE_URL: o site vai usar o banco em memória.')
} else {
  const cliente = new pg.Client({ connectionString: endereco })
  await cliente.connect()
  try {
    await cliente.query(readFileSync(new URL('./esquema.sql', import.meta.url), 'utf8'))
    console.log('Tabelas prontas.')
  } finally {
    await cliente.end()
  }
}
