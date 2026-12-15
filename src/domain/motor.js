// Motor de comandos. Todo cambio de dominio pasa por despachar(estado, comando).
// Valida id, permisos del perfil de demo, revisión esperada, referencias y estado previo
// ANTES de producir el estado nuevo. No toca localStorage: eso lo hace persistencia.js.
import { consultarDisponibilidad } from './disponibilidad.js'
import { esFechaValida, esVerano, nochesEntre } from './fechas.js'
import { calcularTotal } from './lista.js'

export const PERFILES = {
  operacion: { id: 'operacion', nombre: 'Operación', actor: { id: 'op-lucia', nombre: 'Lucía Ferro (demo)' } },
  revisor: { id: 'revisor', nombre: 'Revisor', actor: { id: 'rev-tomas', nombre: 'Tomás Quiroga (demo)' } },
  auditor: { id: 'auditor', nombre: 'Auditor', actor: { id: 'aud-marina', nombre: 'Marina Paz (demo)' } },
}

/** Quién puede ejecutar cada comando. Se aplica acá, no solo ocultando botones. */
export const PERMISOS = {
  crearSolicitud: ['operacion'],
  agregarNota: ['operacion', 'revisor'],
  tomarEnRevision: ['revisor'],
  resolverSolicitud: ['revisor'],
  anularSolicitud: ['revisor'],
  registrarEstadia: ['operacion'],
  crearPropuesta: ['operacion', 'revisor'],
  decidirPropuesta: ['revisor'],
}

export const NOMBRE_COMANDO = {
  crearSolicitud: 'guardar una solicitud',
  agregarNota: 'agregar notas internas',
  tomarEnRevision: 'tomar solicitudes en revisión',
  resolverSolicitud: 'resolver solicitudes',
  anularSolicitud: 'anular solicitudes',
  registrarEstadia: 'registrar estadías cumplidas',
  crearPropuesta: 'proponer cambios',
  decidirPropuesta: 'decidir propuestas',
}

export const TRANSICIONES = {
  Recibida: ['En revisión', 'Anulada'],
  'En revisión': ['Resuelta', 'Anulada'],
  Resuelta: [],
  Anulada: [],
}
export const ESTADOS_SOLICITUD = Object.keys(TRANSICIONES)
export const esFinal = (estado) => TRANSICIONES[estado]?.length === 0

export const TRANSICIONES_RESERVA = { reservada: ['consumida', 'liberada'], consumida: [], liberada: [] }

/** Campos que una propuesta puede cambiar, por entidad. */
export const CAMPOS_PROPONIBLES = {
  solicitud: ['entrada', 'salida', 'huespedes', 'unidadId'],
  reserva: ['liberar', 'huespedes'],
  catalogo: ['precio', 'archivado'],
}

export class Rechazo extends Error {
  constructor(codigo, mensaje, campo = null) {
    super(mensaje)
    this.codigo = codigo
    this.campo = campo
  }
}
const rechazo = (codigo, mensaje, campo) => ({ ok: false, error: { codigo, mensaje, campo } })

// ---------- utilidades ----------
const orden = (v) =>
  Array.isArray(v) ? v.map(orden) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, orden(v[k])])) : v
export const huella = (c) => JSON.stringify(orden({ tipo: c.tipo, entidad: c.entidad ?? null, entidadId: c.entidadId ?? null, actor: c.actor?.id ?? null, datos: c.datos ?? {} }))

/** Siguiente id correlativo derivado de los registros existentes (no hay contador aparte). */
export function siguienteId(registros, prefijo) {
  const max = registros.reduce((m, r) => {
    const n = Number(String(r.id).split('-').pop())
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `${prefijo}-${String(max + 1).padStart(4, '0')}`
}

const coleccion = { solicitud: 'solicitudes', reserva: 'reservas', catalogo: 'catalogo', propuesta: 'propuestas' }
const buscar = (ent, entidad, id) => ent[coleccion[entidad]]?.find((r) => r.id === id)
const exigir = (ent, entidad, id) => {
  const r = buscar(ent, entidad, id)
  if (!r) throw new Rechazo('REFERENCIA_INEXISTENTE', `No existe ${entidad} ${id ?? '(sin id)'}.`)
  return r
}
const texto = (v, campo, nombre, min = 1, max = 500) => {
  const t = typeof v === 'string' ? v.trim() : ''
  if (t.length < min) throw new Rechazo('DATO_FALTANTE', `Falta ${nombre}${min > 1 ? ` (mínimo ${min} caracteres)` : ''}.`, campo)
  if (t.length > max) throw new Rechazo('DATO_INVALIDO', `${nombre} supera ${max} caracteres.`, campo)
  return t
}
const transicionar = (sol, nuevo) => {
  if (!TRANSICIONES[sol.estado]?.includes(nuevo)) {
    throw new Rechazo('TRANSICION_INVALIDA', `Una solicitud ${sol.estado} no puede pasar a ${nuevo}.${esFinal(sol.estado) ? ' Los estados finales no se editan.' : ''}`)
  }
  const anterior = sol.estado
  sol.estado = nuevo
  return anterior
}
const revisarDisponibilidad = (ent, datos, excluirReservaId) => {
  const unidad = ent.catalogo.find((i) => i.id === datos.unidadId && i.tipo === 'unidad')
  const r = consultarDisponibilidad({ unidad, entrada: datos.entrada, salida: datos.salida, huespedes: datos.huespedes, reservas: ent.reservas, temporada: ent.config.temporada, excluirReservaId })
  if (!r.ok) throw new Rechazo(r.errores[0].codigo, r.errores.map((e) => e.mensaje).join(' '))
  return unidad
}
const revisarExtras = (ent, itemIds, entrada) => {
  if (!Array.isArray(itemIds)) throw new Rechazo('DATO_INVALIDO', 'La lista de servicios y excursiones no es válida.')
  if (new Set(itemIds).size !== itemIds.length) throw new Rechazo('DATO_INVALIDO', 'Hay ítems repetidos en la solicitud.')
  return itemIds.map((id) => {
    const it = ent.catalogo.find((i) => i.id === id)
    if (!it || it.tipo === 'unidad') throw new Rechazo('REFERENCIA_INEXISTENTE', `El ítem ${id} no existe en el catálogo de servicios y excursiones.`)
    if (it.archivado) throw new Rechazo('ITEM_ARCHIVADO', `${it.nombre} está archivado.`)
    if (it.soloVerano && !esVerano(entrada)) throw new Rechazo('SOLO_VERANO', `${it.nombre} es solo en verano (diciembre a febrero).`)
    return it
  })
}
const instantanea = (items) => items.map(({ id, tipo, nombre, precio, precioTipo, version }) => ({ id, tipo, nombre, precio, precioTipo, version }))

// ---------- manejadores ----------
const MANEJADORES = {
  crearSolicitud({ ent, cmd, emitir }) {
    const d = cmd.datos ?? {}
    const nombre = texto(d.persona?.nombre, 'persona', 'el nombre de la persona (sintético)', 2, 80)
    if (!esFechaValida(d.entrada)) throw new Rechazo('FECHAS_INVALIDAS', 'Falta una fecha de entrada válida.', 'entrada')
    if (!esFechaValida(d.salida)) throw new Rechazo('FECHAS_INVALIDAS', 'Falta una fecha de salida válida.', 'salida')
    const unidad = revisarDisponibilidad(ent, d)
    const extras = revisarExtras(ent, d.itemIds ?? [], d.entrada)
    const noches = nochesEntre(d.entrada, d.salida)
    const { total } = calcularTotal({ unidadId: unidad.id, itemIds: extras.map((e) => e.id), noches }, ent.catalogo, ent.config.personasExcursion)
    const id = siguienteId(ent.solicitudes, 'SOL')
    ent.solicitudes.push({
      id, persona: { nombre }, unidadId: unidad.id, itemIds: extras.map((e) => e.id), entrada: d.entrada, salida: d.salida,
      huespedes: d.huespedes, creadaEn: cmd.instante, estado: 'Recibida', version: 1, reservaId: null, archivada: false,
      instantanea: { items: instantanea([unidad, ...extras]), importeOrientativo: total, configTemporada: { ...ent.config.temporada } },
      notas: [],
    })
    emitir({ tipo: 'solicitud_creada', entidad: 'solicitud', entidadId: id, estadoAnterior: null, estadoNuevo: 'Recibida', efecto: `Consulta guardada: ${unidad.nombre}, ${noches} noches. No reserva cupo.` })
    return { solicitudId: id }
  },

  agregarNota({ ent, cmd, emitir }) {
    const sol = exigir(ent, 'solicitud', cmd.entidadId)
    if (esFinal(sol.estado)) throw new Rechazo('ESTADO_FINAL', `La solicitud está ${sol.estado}: ya no se edita.`)
    const t = texto(cmd.datos?.texto, 'texto', 'el texto de la nota', 1, 500)
    const nota = { id: siguienteId(sol.notas, `NOTA-${sol.id.split('-')[1]}`), autor: cmd.actor.id, texto: t, instante: cmd.instante }
    sol.notas.push(nota)
    emitir({ tipo: 'nota_agregada', entidad: 'solicitud', entidadId: sol.id, estadoAnterior: sol.estado, estadoNuevo: sol.estado, efecto: 'Nota interna agregada.' })
    return { notaId: nota.id }
  },

  tomarEnRevision({ ent, cmd, emitir }) {
    const sol = exigir(ent, 'solicitud', cmd.entidadId)
    const anterior = transicionar(sol, 'En revisión')
    emitir({ tipo: 'solicitud_transicion', entidad: 'solicitud', entidadId: sol.id, estadoAnterior: anterior, estadoNuevo: sol.estado, efecto: 'La solicitud está en revisión.' })
    return { solicitudId: sol.id, estado: sol.estado }
  },

  resolverSolicitud({ ent, cmd, emitir }) {
    const sol = exigir(ent, 'solicitud', cmd.entidadId)
    if (sol.estado !== 'En revisión') throw new Rechazo('TRANSICION_INVALIDA', `Solo se resuelve una solicitud En revisión (está ${sol.estado}).`)
    // Confirmar revalida fechas, temporada, capacidad y cupos con el estado vigente.
    const unidad = revisarDisponibilidad(ent, sol)
    const extras = revisarExtras(ent, sol.itemIds, sol.entrada)
    const noches = nochesEntre(sol.entrada, sol.salida)
    const calc = calcularTotal({ unidadId: unidad.id, itemIds: extras.map((e) => e.id), noches }, ent.catalogo, ent.config.personasExcursion)
    const reservaId = siguienteId(ent.reservas, 'RES')
    ent.reservas.push({
      id: reservaId, solicitudId: sol.id, unidadId: unidad.id, entrada: sol.entrada, salida: sol.salida, huespedes: sol.huespedes,
      estado: 'reservada', version: 1, confirmadaEn: cmd.instante,
      // Precio congelado al confirmar: los cambios de catálogo posteriores no lo tocan.
      precioCongelado: { lineas: calc.lineas, total: calc.total, personasExcursion: ent.config.personasExcursion },
    })
    const anterior = transicionar(sol, 'Resuelta')
    sol.reservaId = reservaId
    emitir({ tipo: 'solicitud_transicion', entidad: 'solicitud', entidadId: sol.id, estadoAnterior: anterior, estadoNuevo: 'Resuelta', efecto: `Confirmada con la reserva ${reservaId}.` })
    emitir({ tipo: 'reserva_creada', entidad: 'reserva', entidadId: reservaId, estadoAnterior: null, estadoNuevo: 'reservada', efecto: `Reserva ${noches} noches de ${unidad.nombre} (${sol.entrada} a ${sol.salida}).`, importe: calc.total, noches })
    return { solicitudId: sol.id, reservaId, total: calc.total }
  },

  anularSolicitud({ ent, cmd, emitir }) {
    const sol = exigir(ent, 'solicitud', cmd.entidadId)
    const motivo = texto(cmd.datos?.motivo, 'motivo', 'el motivo de la anulación', 5, 300)
    const anterior = transicionar(sol, 'Anulada')
    emitir({ tipo: 'solicitud_transicion', entidad: 'solicitud', entidadId: sol.id, estadoAnterior: anterior, estadoNuevo: 'Anulada', efecto: 'Solicitud anulada. No consume cupos.', motivo })
    return { solicitudId: sol.id, estado: 'Anulada' }
  },

  registrarEstadia({ ent, cmd, emitir }) {
    const res = exigir(ent, 'reserva', cmd.entidadId)
    if (res.estado !== 'reservada') throw new Rechazo('TRANSICION_INVALIDA', `La reserva está ${res.estado}: los estados finales no vuelven a consumir cupos.`)
    const hoy = String(cmd.instante).slice(0, 10)
    if (hoy < res.entrada) throw new Rechazo('ANTES_DE_LA_ENTRADA', `La estadía empieza el ${res.entrada}; todavía no se puede marcar como cumplida.`)
    res.estado = 'consumida'
    res.version += 1
    emitir({ tipo: 'reserva_consumida', entidad: 'reserva', entidadId: res.id, estadoAnterior: 'reservada', estadoNuevo: 'consumida', efecto: 'Estadía cumplida: el cupo reservado pasa a consumido.' })
    return { reservaId: res.id, estado: 'consumida' }
  },

  crearPropuesta({ ent, cmd, emitir }) {
    const d = cmd.datos ?? {}
    if (!CAMPOS_PROPONIBLES[d.entidad]) throw new Rechazo('DATO_INVALIDO', 'La propuesta tiene que apuntar a una solicitud, una reserva o un ítem del catálogo.')
    const reg = exigir(ent, d.entidad, d.registroId)
    const cambios = d.cambios ?? {}
    const claves = Object.keys(cambios)
    if (!claves.length) throw new Rechazo('DATO_FALTANTE', 'La propuesta no tiene cambios.', 'cambios')
    const malas = claves.filter((k) => !CAMPOS_PROPONIBLES[d.entidad].includes(k))
    if (malas.length) throw new Rechazo('DATO_INVALIDO', `No se puede proponer cambiar: ${malas.join(', ')}.`, 'cambios')
    if (d.entidad === 'solicitud' && esFinal(reg.estado)) throw new Rechazo('ESTADO_FINAL', `La solicitud está ${reg.estado}: ya no se edita.`)
    if (d.entidad === 'reserva' && reg.estado !== 'reservada') throw new Rechazo('ESTADO_FINAL', `La reserva está ${reg.estado}: no admite ajustes.`)
    const motivo = texto(d.motivo, 'motivo', 'el motivo de la propuesta', 5, 300)
    const id = siguienteId(ent.propuestas, 'PROP')
    ent.propuestas.push({
      id, entidad: d.entidad, registroId: reg.id, versionPartida: reg.version, cambios, motivo,
      creador: cmd.actor.id, creadaEn: cmd.instante, estado: 'pendiente', decision: null, decisor: null, decididaEn: null, motivoDecision: null,
    })
    emitir({ tipo: 'propuesta_creada', entidad: 'propuesta', entidadId: id, estadoAnterior: null, estadoNuevo: 'pendiente', efecto: 'Propuesta registrada. No mueve recursos hasta que se apruebe.' })
    return { propuestaId: id }
  },

  decidirPropuesta({ ent, cmd, emitir }) {
    const p = exigir(ent, 'propuesta', cmd.entidadId)
    if (p.estado !== 'pendiente') throw new Rechazo('PROPUESTA_DECIDIDA', `La propuesta ya está ${p.estado}.`)
    if (p.creador === cmd.actor.id) throw new Rechazo('CREADOR_NO_DECIDE', 'Quien creó la propuesta no puede decidirla. Tiene que revisarla otra persona.')
    const decision = cmd.datos?.decision
    if (!['aprobar', 'rechazar'].includes(decision)) throw new Rechazo('DATO_INVALIDO', 'La decisión tiene que ser aprobar o rechazar.', 'decision')
    const motivoDecision = decision === 'rechazar' ? texto(cmd.datos?.motivo, 'motivo', 'el motivo del rechazo', 5, 300) : (cmd.datos?.motivo?.trim() || null)
    const cerrar = (estado) => Object.assign(p, { estado, decision, decisor: cmd.actor.id, decididaEn: cmd.instante, motivoDecision })

    if (decision === 'rechazar') {
      cerrar('rechazada')
      emitir({ tipo: 'propuesta_decidida', entidad: 'propuesta', entidadId: p.id, estadoAnterior: 'pendiente', estadoNuevo: 'rechazada', efecto: 'Propuesta rechazada. Nada cambió.', motivo: motivoDecision })
      return { propuestaId: p.id, estado: 'rechazada' }
    }

    const reg = exigir(ent, p.entidad, p.registroId)
    if (reg.version !== p.versionPartida) {
      throw new Rechazo('VERSION_DESACTUALIZADA', `El registro ${reg.id} cambió desde que se hizo la propuesta (versión ${p.versionPartida}, ahora ${reg.version}). Hay que rehacerla con los datos actuales.`)
    }
    const antes = Object.fromEntries(Object.keys(p.cambios).map((k) => [k, k === 'liberar' ? reg.estado : reg[k]]))
    let importe = 0
    if (p.entidad === 'solicitud') {
      if (esFinal(reg.estado)) throw new Rechazo('ESTADO_FINAL', `La solicitud está ${reg.estado}: ya no se edita.`)
      const nuevo = { ...reg, ...p.cambios }
      if (!esFechaValida(nuevo.entrada) || !esFechaValida(nuevo.salida)) throw new Rechazo('FECHAS_INVALIDAS', 'Las fechas propuestas no son válidas.')
      revisarDisponibilidad(ent, nuevo)
      revisarExtras(ent, nuevo.itemIds, nuevo.entrada)
      Object.assign(reg, p.cambios)
    } else if (p.entidad === 'reserva') {
      if (reg.estado !== 'reservada') throw new Rechazo('ESTADO_FINAL', `La reserva está ${reg.estado}: no admite ajustes.`)
      if (p.cambios.huespedes !== undefined) revisarDisponibilidad(ent, { ...reg, huespedes: p.cambios.huespedes }, reg.id)
      if (p.cambios.liberar) {
        reg.estado = 'liberada'
        importe = -reg.precioCongelado.total
      }
      if (p.cambios.huespedes !== undefined) reg.huespedes = p.cambios.huespedes
    } else if (p.entidad === 'catalogo') {
      if (p.cambios.precio !== undefined && (!Number.isInteger(p.cambios.precio) || p.cambios.precio < 0)) throw new Rechazo('DATO_INVALIDO', 'El precio tiene que ser un entero mayor o igual a cero.')
      Object.assign(reg, p.cambios)
    }
    reg.version += 1
    const despues = Object.fromEntries(Object.keys(p.cambios).map((k) => [k, k === 'liberar' ? reg.estado : reg[k]]))
    const ajusteId = siguienteId(ent.ajustes, 'AJU')
    ent.ajustes.push({ id: ajusteId, entidad: p.entidad, registroId: reg.id, propuestaId: p.id, antes, despues, motivo: p.motivo, instante: cmd.instante, importe })
    cerrar('aprobada')
    p.ajusteId = ajusteId
    emitir({ tipo: 'propuesta_decidida', entidad: 'propuesta', entidadId: p.id, estadoAnterior: 'pendiente', estadoNuevo: 'aprobada', efecto: `Aprobada: se crea el ajuste ${ajusteId}.`, motivo: motivoDecision })
    emitir({
      tipo: 'ajuste_aplicado', entidad: p.entidad, entidadId: reg.id, estadoAnterior: JSON.stringify(antes), estadoNuevo: JSON.stringify(despues),
      efecto: p.cambios.liberar ? 'Corrección: se libera el cupo reservado.' : 'Corrección vinculada aplicada.', motivo: p.motivo, importe, ajusteId,
    })
    return { propuestaId: p.id, estado: 'aprobada', ajusteId }
  },
}

/**
 * Aplica un comando. Devuelve { ok:true, estado, resultado, eventos, repetido? } o { ok:false, error }.
 * Nunca muta el estado recibido: si algo falla, el estado confirmado queda intacto.
 */
export function despachar(estado, cmd) {
  if (!cmd || typeof cmd.id !== 'string' || !cmd.id.trim()) return rechazo('COMANDO_INVALIDO', 'El comando no tiene id de operación.')
  if (!MANEJADORES[cmd.tipo]) return rechazo('TIPO_DESCONOCIDO', `Comando desconocido: ${cmd.tipo}.`)

  const previo = estado.comandos.find((c) => c.id === cmd.id)
  if (previo) {
    if (previo.estado === 'rechazado') return rechazo('ID_REUTILIZADO', `El id ${cmd.id} corresponde a un comando ya rechazado. Usá un id nuevo. No se escribió nada.`)
    if (huella(previo) === huella(cmd)) return { ok: true, estado, resultado: previo.resultado, eventos: [], repetido: true }
    return rechazo('ID_REUTILIZADO', `El id ${cmd.id} ya se usó con otros datos. No se escribió nada.`)
  }

  const perfil = cmd.actor?.perfil
  const actorValido = PERFILES[perfil]?.actor.id === cmd.actor?.id
  if (!actorValido) return rechazo('ACTOR_INVALIDO', 'El actor no corresponde a ningún perfil de demo.')
  if (!PERMISOS[cmd.tipo].includes(perfil)) {
    return rechazo('SIN_PERMISO', `El perfil ${PERFILES[perfil].nombre} no puede ${NOMBRE_COMANDO[cmd.tipo]}. (Permiso de demo, no es seguridad real.)`)
  }
  if (cmd.revisionEsperada !== estado.revision) {
    return rechazo('CONFLICTO_REVISION', `Los datos cambiaron mientras editabas (esperabas la revisión ${cmd.revisionEsperada} y la vigente es ${estado.revision}). No se guardó nada: actualizá y volvé a revisar.`)
  }
  if (typeof cmd.instante !== 'string' || Number.isNaN(Date.parse(cmd.instante))) return rechazo('COMANDO_INVALIDO', 'El comando no tiene un instante válido.')

  const ent = structuredClone(estado.entidades)
  const nuevos = []
  let resultado
  try {
    resultado = MANEJADORES[cmd.tipo]({ ent, cmd, emitir: (e) => nuevos.push(e) })
  } catch (e) {
    if (e instanceof Rechazo) return rechazo(e.codigo, e.message, e.campo)
    throw e
  }
  const revision = estado.revision + 1
  const eventos = []
  for (const e of nuevos) {
    eventos.push({ id: siguienteId([...estado.eventos, ...eventos], 'EVT'), comandoId: cmd.id, revision, instante: cmd.instante, motivo: null, importe: 0, ...e })
  }
  const registro = {
    id: cmd.id, tipo: cmd.tipo, entidad: cmd.entidad ?? null, entidadId: cmd.entidadId ?? null, actor: { ...cmd.actor },
    instante: cmd.instante, revisionEsperada: cmd.revisionEsperada, datos: cmd.datos ?? {}, estado: 'aplicado', revisionResultante: revision, resultado,
  }
  return {
    ok: true,
    resultado,
    eventos,
    estado: { ...estado, revision, entidades: ent, eventos: [...estado.eventos, ...eventos], comandos: [...estado.comandos, registro] },
  }
}

/** Arma un comando con los datos del perfil activo. */
export function armarComando({ id, tipo, entidad = null, entidadId = null, perfil, revisionEsperada, datos = {}, instante }) {
  return { id, tipo, entidad, entidadId, actor: { id: PERFILES[perfil].actor.id, perfil }, instante, revisionEsperada, datos }
}

export const puede = (perfil, tipo) => PERMISOS[tipo]?.includes(perfil) ?? false
export const nombreActor = (id) => Object.values(PERFILES).find((p) => p.actor.id === id)?.actor.nombre ?? id
