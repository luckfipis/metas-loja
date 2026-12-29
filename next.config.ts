import type { NextConfig } from 'next'

const config: NextConfig = {
  // O PGlite carrega arquivos próprios em tempo de execução, então fica fora do pacote.
  serverExternalPackages: ['@electric-sql/pglite', 'pg'],
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
}
export default config
