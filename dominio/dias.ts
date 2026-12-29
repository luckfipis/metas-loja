/** Dias são textos como "2026-12-22" e meses como "2026-12". Assim o fuso do servidor nunca muda a data. */

const FECHADO = ['12-25', '01-01']

/** Quanto cada dia da semana vende em relação a um dia comum, de domingo a sábado. */
const PESOS = [0, 1, 1, 1, 1, 1.3, 1.8]

const emUtc = (dia: string) => new Date(`${dia}T00:00:00Z`)
const emTexto = (data: Date) => data.toISOString().slice(0, 10)

export function hojeNaLoja(agora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(agora)
}

export const mesDe = (dia: string) => dia.slice(0, 7)
export const diaDaSemana = (dia: string) => emUtc(dia).getUTCDay()
export const mesValido = (texto: string) => /^20\d\d-(0[1-9]|1[0-2])$/.test(texto)
export const diaValido = (texto: string) =>
  /^20\d\d-\d\d-\d\d$/.test(texto) && !Number.isNaN(emUtc(texto).getTime()) && emTexto(emUtc(texto)) === texto

export function somarDias(dia: string, quantos: number): string {
  const data = emUtc(dia)
  data.setUTCDate(data.getUTCDate() + quantos)
  return emTexto(data)
}

export function diasDoMes(mes: string): string[] {
  const dias: string[] = []
  for (let dia = `${mes}-01`; mesDe(dia) === mes; dia = somarDias(dia, 1)) dias.push(dia)
  return dias
}

export const mesAnterior = (mes: string) => mesDe(somarDias(`${mes}-01`, -1))

export function peso(dia: string): number {
  return FECHADO.includes(dia.slice(5)) ? 0 : PESOS[diaDaSemana(dia)]!
}

export function proximoDiaAberto(dia: string): string {
  let proximo = somarDias(dia, 1)
  while (peso(proximo) === 0) proximo = somarDias(proximo, 1)
  return proximo
}

const formatar = (opcoes: Intl.DateTimeFormatOptions) => {
  const formato = new Intl.DateTimeFormat('pt-BR', { ...opcoes, timeZone: 'UTC' })
  return (dia: string) => formato.format(emUtc(dia))
}
export const diaPorExtenso = formatar({ weekday: 'long', day: 'numeric', month: 'long' })
export const diaCurto = formatar({ day: '2-digit', month: '2-digit' })
const mesLongo = formatar({ month: 'long' })
export const nomeDoMes = (mes: string) => mesLongo(`${mes}-01`)
