import { aDia, enTemporada, esFechaValida, listaNoches, sumarDias } from './fechas.js'

export const ESTADOS_QUE_OCUPAN = ['reservada', 'consumida']

/** Dos estadías se solapan si comparten al menos una noche (la salida no cuenta como noche). */
export const seSolapan = (a, b) => aDia(a.entrada) < aDia(b.salida) && aDia(b.entrada) < aDia(a.salida)

/**
 * Consulta de disponibilidad de una unidad para [entrada, salida) y cantidad de huéspedes.
 * Devuelve { ok, errores[], noches[] }. Se usa al crear la solicitud y se revalida al confirmar.
 */
export function consultarDisponibilidad({ unidad, entrada, salida, huespedes, reservas, temporada, excluirReservaId = null }) {
  const errores = []
  if (!unidad) return { ok: false, errores: [{ codigo: 'UNIDAD_INEXISTENTE', mensaje: 'La unidad elegida no existe.' }], noches: [] }
  if (unidad.archivado) errores.push({ codigo: 'UNIDAD_ARCHIVADA', mensaje: `${unidad.nombre} está archivada y no recibe solicitudes.` })
  if (!esFechaValida(entrada) || !esFechaValida(salida)) {
    errores.push({ codigo: 'FECHAS_INVALIDAS', mensaje: 'Las fechas de entrada y salida no son válidas.' })
    return { ok: false, errores, noches: [] }
  }
  if (aDia(salida) <= aDia(entrada)) {
    errores.push({ codigo: 'FECHAS_INVALIDAS', mensaje: 'La salida tiene que ser posterior a la entrada.' })
    return { ok: false, errores, noches: [] }
  }
  if (temporada) {
    if (!enTemporada(entrada, temporada)) errores.push({ codigo: 'FUERA_DE_TEMPORADA', mensaje: 'La entrada cae fuera de temporada.' })
    else if (sumarDias(salida, -1) > temporada.cierre) errores.push({ codigo: 'FUERA_DE_TEMPORADA', mensaje: 'La última noche cae después del cierre de temporada.' })
  }
  if (!Number.isInteger(huespedes) || huespedes < 1) errores.push({ codigo: 'HUESPEDES_INVALIDOS', mensaje: 'Indicá al menos un huésped.' })
  else if (huespedes > unidad.capacidad) errores.push({ codigo: 'CAPACIDAD_EXCEDIDA', mensaje: `${unidad.nombre} admite hasta ${unidad.capacidad} huéspedes y pediste ${huespedes}.` })

  const pedida = { entrada, salida }
  const choques = reservas.filter(
    (r) => r.unidadId === unidad.id && r.id !== excluirReservaId && ESTADOS_QUE_OCUPAN.includes(r.estado) && seSolapan(r, pedida),
  )
  // Cupos por noche: cada noche pedida no puede superar los cupos de la unidad.
  const noches = listaNoches(entrada, salida)
  const llenas = noches.filter((n) => choques.filter((r) => n >= r.entrada && n < r.salida).length >= (unidad.cupos ?? 1))
  if (llenas.length) errores.push({ codigo: 'SIN_DISPONIBILIDAD', mensaje: `${unidad.nombre} ya está reservada la${llenas.length > 1 ? 's' : ''} noche${llenas.length > 1 ? 's' : ''} ${llenas.join(', ')}.` })
  return { ok: errores.length === 0, errores, noches }
}
