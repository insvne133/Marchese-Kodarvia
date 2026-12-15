import { redondear } from './dinero.js'
import { sumarDias, enTemporada, esFechaValida, esVerano } from './fechas.js'

export const LISTA_VACIA = { unidadId: null, itemIds: [], llegada: '', noches: 2, huespedes: 2 }

/** Agrega un ítem. Solo una unidad: elegir otra reemplaza la anterior y devuelve un aviso. */
export function agregarALista(lista, item) {
  if (item.tipo === 'unidad') {
    if (lista.unidadId === item.id) return { lista, aviso: null }
    const reemplazada = lista.unidadId
    return { lista: { ...lista, unidadId: item.id }, aviso: reemplazada ? { tipo: 'reemplazo', anterior: reemplazada, nueva: item.id } : null }
  }
  if (lista.itemIds.includes(item.id)) return { lista, aviso: null }
  return { lista: { ...lista, itemIds: [...lista.itemIds, item.id] }, aviso: null }
}

export function quitarDeLista(lista, id) {
  if (lista.unidadId === id) return { ...lista, unidadId: null }
  return { ...lista, itemIds: lista.itemIds.filter((x) => x !== id) }
}

export const vaciarLista = (lista) => ({ ...lista, unidadId: null, itemIds: [] })
export const estaEnLista = (lista, id) => lista.unidadId === id || lista.itemIds.includes(id)

/**
 * Total estimado: unidad × noches + excursiones × personas (2). Los servicios incluidos suman cero.
 * Usa los precios del catálogo que recibe (la configuración vigente).
 */
export function calcularTotal({ unidadId, itemIds, noches }, catalogo, personas = 2) {
  const porId = new Map(catalogo.map((i) => [i.id, i]))
  const unidad = unidadId ? porId.get(unidadId) : null
  const n = Number.isInteger(noches) && noches > 0 ? noches : 0
  const lineas = []
  if (unidad) lineas.push({ id: unidad.id, nombre: unidad.nombre, tipo: 'unidad', unitario: unidad.precio, cantidad: n, unidadCantidad: 'noches', subtotal: redondear(unidad.precio * n) })
  for (const id of itemIds) {
    const it = porId.get(id)
    if (!it) continue
    if (it.tipo === 'excursion') lineas.push({ id, nombre: it.nombre, tipo: 'excursion', unitario: it.precio, cantidad: personas, unidadCantidad: 'personas', subtotal: redondear(it.precio * personas) })
    else lineas.push({ id, nombre: it.nombre, tipo: it.tipo, unitario: 0, cantidad: 1, unidadCantidad: 'incluido', subtotal: 0 })
  }
  return { lineas, total: lineas.reduce((a, l) => a + l.subtotal, 0) }
}

/** Valida que la consulta se pueda armar. Devuelve la lista de problemas (vacía si está todo bien). */
export function validarConsulta(lista, catalogo, temporada) {
  const problemas = []
  if (!lista.unidadId && lista.itemIds.length === 0) problemas.push('Tu lista está vacía.')
  if (!esFechaValida(lista.llegada)) problemas.push('Elegí la fecha de llegada.')
  else if (!enTemporada(lista.llegada, temporada)) problemas.push(`Esa llegada está fuera de temporada. Abrimos del ${temporada.apertura.split('-').reverse().join('/')} al ${temporada.cierre.split('-').reverse().join('/')}.`)
  if (!Number.isInteger(lista.noches) || lista.noches < 1) problemas.push('Indicá al menos una noche.')
  if (esFechaValida(lista.llegada) && enTemporada(lista.llegada, temporada) && Number.isInteger(lista.noches) && lista.noches > 0) {
    const ultima = sumarDias(lista.llegada, lista.noches - 1)
    if (ultima > temporada.cierre) problemas.push('La estadía termina después del cierre de temporada.')
  }
  if (esFechaValida(lista.llegada) && !esVerano(lista.llegada)) {
    const fuera = lista.itemIds.map((id) => catalogo.find((c) => c.id === id)).filter((i) => i?.soloVerano)
    for (const i of fuera) problemas.push(`${i.nombre} es solo en verano (diciembre a febrero).`)
  }
  return problemas
}
