import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE, ehId } from './dominio/visitante'

/** Dá um número a cada visitante, para cada um ter a própria loja de exemplo. */
export function proxy(pedido: NextRequest) {
  if (ehId(pedido.cookies.get(COOKIE)?.value)) return NextResponse.next()

  const id = crypto.randomUUID()
  pedido.cookies.set(COOKIE, id) // a página desta mesma visita já enxerga
  const resposta = NextResponse.next({ request: { headers: pedido.headers } })
  resposta.cookies.set(COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: pedido.nextUrl.protocol === 'https:',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
  return resposta
}

export const config = { matcher: '/' }
