// Validación de la instantánea persistida y migración v1 → v2.
// Una copia desconocida, truncada, con ids duplicados o referencias inexistentes se rechaza
// completa: nunca se restaura en parte ni se vuelve a sembrar sola.
export const VERSION_ESQUEMA = 2
const COLECCIONES = ['catalogo', 'solicitudes', 'reservas', 'propuestas', 'ajustes']

const fallo = (codigo, mensaje) => ({ ok: false, error: { codigo, mensaje } })
const esObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

function validarEntidades(ent) {
  if (!esObj(ent)) return 'Faltan las entidades.'
  if (!esObj(ent.config) || !esObj(ent.config.temporada)) return 'Falta la configuración de temporada.'
  for (const c of COLECCIONES) {
    if (!Array.isArray(ent[c])) return `Falta la colección ${c}.`
    const ids = new Set()
    for (const r of ent[c]) {
      if (!esObj(r) || typeof r.id !== 'string' || !r.id) return `Hay un registro sin id en ${c}.`
      if (ids.has(r.id)) return `Id duplicado en ${c}: ${r.id}.`
      ids.add(r.id)
    }
  }
  const cat = new Map(ent.catalogo.map((i) => [i.id, i]))
  const sols = new Set(ent.solicitudes.map((s) => s.id))
  const ress = new Set(ent.reservas.map((r) => r.id))
  const props = new Set(ent.propuestas.map((p) => p.id))
  const porEntidad = { solicitud: sols, reserva: ress, catalogo: new Set(cat.keys()) }
  for (const i of ent.catalogo) {
    if (!['unidad', 'servicio', 'excursion'].includes(i.tipo)) return `Tipo inválido en ${i.id}.`
    if (!Number.isInteger(i.precio) || i.precio < 0) return `Precio inválido en ${i.id}.`
  }
  for (const s of ent.solicitudes) {
    if (cat.get(s.unidadId)?.tipo !== 'unidad') return `La solicitud ${s.id} apunta a una unidad inexistente (${s.unidadId}).`
    if (!Array.isArray(s.itemIds) || s.itemIds.some((id) => !cat.has(id))) return `La solicitud ${s.id} apunta a un ítem inexistente.`
    if (s.reservaId && !ress.has(s.reservaId)) return `La solicitud ${s.id} apunta a una reserva inexistente (${s.reservaId}).`
    if (!Number.isInteger(s.huespedes)) return `Huéspedes inválidos en ${s.id}.`
  }
  for (const r of ent.reservas) {
    if (!sols.has(r.solicitudId)) return `La reserva ${r.id} apunta a una solicitud inexistente (${r.solicitudId}).`
    if (cat.get(r.unidadId)?.tipo !== 'unidad') return `La reserva ${r.id} apunta a una unidad inexistente.`
    if (!Number.isInteger(r.precioCongelado?.total)) return `La reserva ${r.id} no tiene precio congelado.`
  }
  for (const p of ent.propuestas) {
    if (!porEntidad[p.entidad]?.has(p.registroId)) return `La propuesta ${p.id} apunta a un registro inexistente (${p.registroId}).`
    if (p.decisor && p.decisor === p.creador) return `La propuesta ${p.id} tiene el mismo creador y decisor.`
  }
  for (const a of ent.ajustes) {
    if (!porEntidad[a.entidad]?.has(a.registroId)) return `El ajuste ${a.id} apunta a un registro inexistente.`
    if (!props.has(a.propuestaId)) return `El ajuste ${a.id} apunta a una propuesta inexistente.`
  }
  return null
}

/** Valida una instantánea v2 completa. */
export function validarV2(s) {
  if (!esObj(s)) return fallo('FORMATO_INVALIDO', 'La copia no es un objeto JSON.')
  if (s.schemaVersion !== VERSION_ESQUEMA) return fallo('VERSION_DESCONOCIDA', `schemaVersion ${s.schemaVersion} no es compatible.`)
  if (!Number.isInteger(s.revision) || s.revision < 0) return fallo('FORMATO_INVALIDO', 'Falta la revisión.')
  if (!Array.isArray(s.eventos) || !Array.isArray(s.comandos)) return fallo('FORMATO_INVALIDO', 'Faltan eventos o comandos.')
  const err = validarEntidades(s.entidades)
  if (err) return fallo('COPIA_INCONSISTENTE', err)
  const cmdIds = new Set()
  for (const c of s.comandos) {
    if (!esObj(c) || typeof c.id !== 'string') return fallo('FORMATO_INVALIDO', 'Hay un comando sin id.')
    if (cmdIds.has(c.id)) return fallo('COPIA_INCONSISTENTE', `Id de comando duplicado: ${c.id}.`)
    cmdIds.add(c.id)
  }
  const evIds = new Set()
  for (const e of s.eventos) {
    if (!esObj(e) || typeof e.id !== 'string') return fallo('FORMATO_INVALIDO', 'Hay un evento sin id.')
    if (evIds.has(e.id)) return fallo('COPIA_INCONSISTENTE', `Id de evento duplicado: ${e.id}.`)
    evIds.add(e.id)
    if (!cmdIds.has(e.comandoId)) return fallo('COPIA_INCONSISTENTE', `El evento ${e.id} apunta a un comando inexistente.`)
  }
  const aplicados = s.comandos.filter((c) => c.estado === 'aplicado').map((c) => c.revisionResultante)
  if (aplicados.some((r) => r > s.revision)) return fallo('COPIA_INCONSISTENTE', 'Hay comandos con revisión posterior a la instantánea.')
  return { ok: true, estado: s }
}

/** v1: { schemaVersion: 1, entidades } sin eventos ni comandos. v2 agrega revision: 1, eventos y comandos vacíos. */
export function migrarV1aV2(v1) {
  if (!esObj(v1) || v1.schemaVersion !== 1) return fallo('VERSION_DESCONOCIDA', 'No es una copia v1.')
  const err = validarEntidades(v1.entidades)
  if (err) return fallo('COPIA_INCONSISTENTE', err)
  const v2 = { schemaVersion: 2, revision: 1, entidades: structuredClone(v1.entidades), eventos: [], comandos: [] }
  return validarV2(v2) // se valida completa antes de reemplazar nada
}

/** Interpreta texto guardado o importado. No escribe nada. */
export function leerCopia(texto) {
  let datos
  try {
    datos = JSON.parse(texto)
  } catch {
    return fallo('COPIA_TRUNCADA', 'La copia está truncada o no es JSON válido.')
  }
  if (!esObj(datos)) return fallo('FORMATO_INVALIDO', 'La copia no es un objeto JSON.')
  if (datos.schemaVersion === 1) {
    const r = migrarV1aV2(datos)
    return r.ok ? { ...r, migrada: true } : r
  }
  if (datos.schemaVersion === 2) return validarV2(datos)
  return fallo('VERSION_DESCONOCIDA', `Formato desconocido (schemaVersion: ${JSON.stringify(datos.schemaVersion ?? null)}).`)
}
