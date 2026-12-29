import 'server-only'
import { cookies } from 'next/headers'
import { COOKIE, ehId } from '../dominio/visitante'

export async function lojaDoVisitante(): Promise<string | null> {
  const id = (await cookies()).get(COOKIE)?.value
  return ehId(id) ? id : null
}
