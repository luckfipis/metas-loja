import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/sofia-sans/wght.css'
import './estilos.css'

export const metadata: Metadata = {
  title: 'Na Medida: metas de vendas da loja',
  description: 'Mostra quanto a loja precisa vender hoje para bater a meta do mês.',
}
export const viewport: Viewport = { themeColor: '#24305e' }

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
