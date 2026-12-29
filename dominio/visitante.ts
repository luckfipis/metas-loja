export const COOKIE = 'loja'

export const ehId = (texto: unknown): texto is string =>
  typeof texto === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(texto)
