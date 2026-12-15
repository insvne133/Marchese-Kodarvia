// Conciliación: los totales se reconstruyen desde los eventos y se comparan con la ficha
// (entidades), el resumen del panel y la exportación CSV. Las diferencias se muestran, no se ocultan.
import { ESTADOS_SOLICITUD } from './motor.js'
import { nochesEntre } from './fechas.js'

const coincideFiltro = (f, unidadId) => !f.unidadId || f.unidadId === 'todas' || f.unidadId === unidadId

/** Desde eventos: estado vigente de cada solicitud/reserva y suma de importes confirmados. */
export function totalesDesdeEventos(eventos, entidades, filtro = {}) {
  const unidadDe = new Map([...entidades.solicitudes, ...entidades.reservas].map((r) => [r.id, r.unidadId]))
  const estadoSol = new Map()
  const estadoRes = new Map()
  let importe = 0
  let noches = 0
  for (const e of eventos) {
    if (!coincideFiltro(filtro, unidadDe.get(e.entidadId))) continue
    if (e.entidad === 'solicitud' && ['solicitud_creada', 'solicitud_transicion'].includes(e.tipo)) estadoSol.set(e.entidadId, e.estadoNuevo)
    if (e.entidad === 'reserva') {
      if (e.tipo === 'reserva_creada') { estadoRes.set(e.entidadId, 'reservada'); noches += e.noches ?? 0 }
      if (e.tipo === 'reserva_consumida') estadoRes.set(e.entidadId, 'consumida')
      if (e.tipo === 'ajuste_aplicado' && JSON.parse(e.estadoNuevo).liberar === 'liberada') { estadoRes.set(e.entidadId, 'liberada'); noches -= nochesDeReserva(entidades, e.entidadId) }
      importe += e.importe ?? 0
    }
  }
  return armar(estadoSol, estadoRes, importe, noches)
}

const nochesDeReserva = (ent, id) => {
  const r = ent.reservas.find((x) => x.id === id)
  return r ? nochesEntre(r.entrada, r.salida) : 0
}

/** Desde la ficha: lo que dicen hoy las entidades. */
export function totalesDesdeEntidades(entidades, filtro = {}) {
  const estadoSol = new Map(entidades.solicitudes.filter((s) => coincideFiltro(filtro, s.unidadId)).map((s) => [s.id, s.estado]))
  const res = entidades.reservas.filter((r) => coincideFiltro(filtro, r.unidadId))
  const estadoRes = new Map(res.map((r) => [r.id, r.estado]))
  const activas = res.filter((r) => r.estado !== 'liberada')
  const importe = activas.reduce((a, r) => a + r.precioCongelado.total, 0)
  const noches = activas.reduce((a, r) => a + nochesEntre(r.entrada, r.salida), 0)
  return armar(estadoSol, estadoRes, importe, noches)
}

function armar(estadoSol, estadoRes, importe, noches) {
  const porEstado = Object.fromEntries(ESTADOS_SOLICITUD.map((e) => [e, 0]))
  for (const v of estadoSol.values()) porEstado[v] = (porEstado[v] ?? 0) + 1
  const reservas = { reservada: 0, consumida: 0, liberada: 0 }
  for (const v of estadoRes.values()) reservas[v] += 1
  return { solicitudes: estadoSol.size, porEstado, reservas, importeConfirmado: importe, nochesReservadas: noches }
}

/** Exportación CSV de reservas (con los mismos filtros). */
export function exportarCSV(entidades, filtro = {}) {
  const fila = (v) => v.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(';')
  const out = [fila(['reserva', 'solicitud', 'unidad', 'entrada', 'salida', 'noches', 'huespedes', 'estado', 'importe_congelado'])]
  for (const r of entidades.reservas.filter((r) => coincideFiltro(filtro, r.unidadId))) {
    out.push(fila([r.id, r.solicitudId, r.unidadId, r.entrada, r.salida, nochesEntre(r.entrada, r.salida), r.huespedes, r.estado, r.precioCongelado.total]))
  }
  return out.join('\n')
}

/** Relee el CSV exportado y suma importe y noches de las reservas no liberadas. */
export function totalesDesdeCSV(csv) {
  const filas = csv.trim().split('\n').slice(1).map((l) => l.split(';').map((c) => c.replace(/^"|"$/g, '').replaceAll('""', '"')))
  const activas = filas.filter((f) => f[7] !== 'liberada')
  return {
    reservas: filas.length,
    importeConfirmado: activas.reduce((a, f) => a + Number(f[8]), 0),
    nochesReservadas: activas.reduce((a, f) => a + Number(f[5]), 0),
  }
}

/** Compara las tres fuentes y devuelve las diferencias (nunca las fuerza a cero). */
export function conciliar(estado, filtro = {}) {
  const ev = totalesDesdeEventos(estado.eventos, estado.entidades, filtro)
  const fi = totalesDesdeEntidades(estado.entidades, filtro)
  const csv = totalesDesdeCSV(exportarCSV(estado.entidades, filtro))
  const filas = [
    ['Importe confirmado', ev.importeConfirmado, fi.importeConfirmado, csv.importeConfirmado],
    ['Noches reservadas', ev.nochesReservadas, fi.nochesReservadas, csv.nochesReservadas],
    ['Reservas', ev.reservas.reservada + ev.reservas.consumida + ev.reservas.liberada, fi.reservas.reservada + fi.reservas.consumida + fi.reservas.liberada, csv.reservas],
    ...ESTADOS_SOLICITUD.map((e) => [`Solicitudes ${e}`, ev.porEstado[e], fi.porEstado[e], null]),
  ].map(([concepto, eventos, ficha, exportacion]) => ({
    concepto, eventos, ficha, exportacion,
    coincide: eventos === ficha && (exportacion === null || exportacion === ficha),
    diferencia: ficha - eventos,
  }))
  return { filas, todoCoincide: filas.every((f) => f.coincide), eventos: ev, ficha: fi }
}

/** Indicadores. Si el denominador es cero devuelven null y la UI muestra «Sin datos». */
export function indicadores(entidades, filtro = {}, temporada) {
  const sols = entidades.solicitudes.filter((s) => coincideFiltro(filtro, s.unidadId))
  const cerradas = sols.filter((s) => s.estado === 'Resuelta' || s.estado === 'Anulada')
  const resueltas = cerradas.filter((s) => s.estado === 'Resuelta').length
  const activas = entidades.reservas.filter((r) => coincideFiltro(filtro, r.unidadId) && r.estado !== 'liberada')
  const noches = activas.reduce((a, r) => a + nochesEntre(r.entrada, r.salida), 0)
  const unidades = entidades.catalogo.filter((i) => i.tipo === 'unidad' && !i.archivado && coincideFiltro(filtro, i.id))
  const capacidad = temporada ? (nochesEntre(temporada.apertura, temporada.cierre) + 1) * unidades.reduce((a, u) => a + (u.cupos ?? 1), 0) : 0
  return {
    tasaResolucion: cerradas.length ? resueltas / cerradas.length : null,
    promedioNoches: activas.length ? noches / activas.length : null,
    ocupacionTemporada: capacidad ? noches / capacidad : null,
    base: { cerradas: cerradas.length, activas: activas.length, capacidad },
  }
}
