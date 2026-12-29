/** Todo valor é guardado em centavos inteiros. Assim 0,1 + 0,2 nunca vira 0,30000000000000004. */
export function lerReais(texto: string): number | null {
  const limpo = texto.replace(/^\s*R\$/, '').trim()
  // Com vírgula, ou com ponto de milhar: 1.234,56 e 1.500. Ponto com até duas casas: 189.90.
  const brasileiro = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(limpo)
  const comPonto = /^(\d+)\.(\d{1,2})$/.exec(limpo)
  const partes = brasileiro ?? comPonto
  if (!partes) return null
  const reais = Number(partes[1]!.replaceAll('.', ''))
  return reais * 100 + Number((partes[2] ?? '').padEnd(2, '0'))
}

export function emReais(centavos: number, comCentavos = false): string {
  const casas = comCentavos ? 2 : 0
  return (centavos / 100)
    .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas })
    .replace(/\u00a0/g, ' ')
}
