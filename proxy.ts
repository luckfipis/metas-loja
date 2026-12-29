import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE, ehId } from './dominio/visitante'

/** Dá um número a cada visitante, para cada um ter a própria loja de exemplo. */
export function proxy(pedido: NextRequest) {
  if (ehId(pedido.cookies.get(COOKIE)?.value)) return NextResponse.next()

  const id = crypto.randomUUID()
  pedido.cookies.set(COOKIE, id) // a página desta mesma visita já enxerga
  const resposta = NextResponse.next({ request: { headers: pedido.headers } })
  const https = pedido.nextUrl.protocol === 'https:'
  resposta.cookies.set(COOKIE, id, {
    httpOnly: true,
    // O portfólio abre este site em um iframe. Sem isto, o navegador bloqueia o cookie
    // e cada clique cairia em uma loja nova. Particionado, ele não serve para rastrear ninguém.
    sameSite: https ? 'none' : 'lax',
    partitioned: https,
    secure: https,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
  return resposta
}

export const config = { matcher: '/' }
