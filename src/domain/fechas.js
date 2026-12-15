// Fechas como texto 'AAAA-MM-DD' (sin hora). Los cálculos se hacen en días enteros UTC
// para que no influya el huso del navegador. "Hoy" se resuelve con la zona configurada.
const DIA_MS = 86400000

export const esFechaValida = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  return aFecha(aDia(s)) === s
}
export const aDia = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DIA_MS
}
export const aFecha = (n) => new Date(n * DIA_MS).toISOString().slice(0, 10)
export const sumarDias = (s, n) => aFecha(aDia(s) + n)
export const nochesEntre = (entrada, salida) => aDia(salida) - aDia(entrada)

/** Noches ocupadas: desde la entrada inclusive hasta la salida excluida. */
export const listaNoches = (entrada, salida) => {
  const out = []
  for (let d = aDia(entrada); d < aDia(salida); d++) out.push(aFecha(d))
  return out
}

export const hoyEnZona = (zona, ahora = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora)

/** Temporada abierta: apertura y cierre inclusivos (el cierre es el domingo de Semana Santa, dato editable). */
export const enTemporada = (fecha, temporada) =>
  esFechaValida(fecha) && fecha >= temporada.apertura && fecha <= temporada.cierre

/** «Solo verano»: del 1 de diciembre al último día de febrero, cualquier año. */
export const esVerano = (fecha) => {
  if (!esFechaValida(fecha)) return false
  const mes = Number(fecha.slice(5, 7))
  return mes === 12 || mes === 1 || mes === 2
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
export const fechaLarga = (s) => {
  if (!esFechaValida(s)) return 'Sin fecha'
  const dt = new Date(aDia(s) * DIA_MS)
  return `${DIAS[dt.getUTCDay()]} ${dt.getUTCDate()} ${MESES[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`
}
export const fechaCorta = (s) => (esFechaValida(s) ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : 'Sin fecha')
