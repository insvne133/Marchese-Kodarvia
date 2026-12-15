import { describe, expect, it } from 'vitest'
import { COMANDOS_SEMILLA, estadoBase } from './base.js'
import { conciliar, indicadores } from './conciliacion.js'
import { leerCopia } from './esquema.js'
import { armarComando, despachar } from './motor.js'
import { adaptadorMemoria, CLAVE, cargarEstado, ejecutarYGuardar, restaurarCopia } from './persistencia.js'
import { crearSemilla } from './semilla.js'

const RELOJ = '2026-12-12T15:00:00.000Z' // reloj fijo
const cmd = (o) => armarComando({ instante: RELOJ, ...o })
const nuevaSolicitud = (estado, id = 'OP-1', extra = {}) =>
  cmd({ id, tipo: 'crearSolicitud', entidad: 'solicitud', perfil: 'operacion', revisionEsperada: estado.revision,
    datos: { persona: { nombre: 'Persona demo' }, unidadId: 'UNI-PIRAMIDE', itemIds: ['EXC-CASCADA'], entrada: '2027-01-10', salida: '2027-01-12', huespedes: 2, ...extra } })
const aplicar = (estado, c) => {
  const r = despachar(estado, c)
  if (!r.ok) throw new Error(r.error.mensaje)
  return r.estado
}

describe('Semilla', () => {
  it('6 comandos: 5 aplicados con revisiones consecutivas y 1 rechazado sin evento', () => {
    const s = crearSemilla()
    const aplicados = s.comandos.filter((c) => c.estado === 'aplicado')
    expect(s.comandos).toHaveLength(6)
    expect(new Set(s.comandos.map((c) => c.id)).size).toBe(6)
    expect(aplicados.map((c) => c.revisionResultante)).toEqual([1, 2, 3, 4, 5])
    const rech = s.comandos.find((c) => c.estado === 'rechazado')
    expect(s.eventos.some((e) => e.comandoId === rech.id)).toBe(false)
    expect(s.revision).toBe(5)
  })
  it('es exactamente el resultado de sus antecedentes y concilia', () => {
    let e = estadoBase()
    for (const c of COMANDOS_SEMILLA) e = aplicar(e, c)
    const s = crearSemilla()
    expect(s.entidades.reservas).toEqual(e.entidades.reservas)
    expect(s.entidades.solicitudes).toEqual(e.entidades.solicitudes)
    expect(conciliar(s).todoCoincide).toBe(true)
  })
  it('2 propuestas (pendiente y rechazada) con creador y decisor distintos y sin mover recursos', () => {
    const s = crearSemilla()
    expect(s.entidades.propuestas.map((p) => p.estado)).toEqual(['pendiente', 'rechazada'])
    const r = s.entidades.propuestas[1]
    expect(r.creador).not.toBe(r.decisor)
    expect(s.entidades.ajustes).toEqual([])
  })
  it('cargar no re-ejecuta antecedentes ni resiembra si la clave existe', () => {
    const ad = adaptadorMemoria()
    const a = cargarEstado(ad)
    expect(a.sembrado).toBe(true)
    const b = cargarEstado(ad)
    expect(b.sembrado).toBeUndefined()
    expect(b.estado).toEqual(a.estado)
  })
})

describe('1. Idempotencia', () => {
  it('mismo id y datos: un único efecto y el mismo resultado', () => {
    const s = crearSemilla()
    const c = nuevaSolicitud(s)
    const r1 = despachar(s, c)
    const r2 = despachar(r1.estado, c)
    expect(r2.ok).toBe(true)
    expect(r2.repetido).toBe(true)
    expect(r2.resultado).toEqual(r1.resultado)
    expect(r2.estado).toBe(r1.estado)
    expect(r2.estado.entidades.solicitudes).toHaveLength(s.entidades.solicitudes.length + 1)
  })
  it('mismo id con otros datos: rechazo sin tocar el estado', () => {
    const s = crearSemilla()
    const r1 = despachar(s, nuevaSolicitud(s))
    const otro = nuevaSolicitud(r1.estado, 'OP-1', { huespedes: 1 })
    const antes = JSON.stringify(r1.estado)
    const r2 = despachar(r1.estado, otro)
    expect(r2.ok).toBe(false)
    expect(r2.error.codigo).toBe('ID_REUTILIZADO')
    expect(JSON.stringify(r1.estado)).toBe(antes)
  })
})

describe('2. Revisión desactualizada', () => {
  it('conflicto explícito y ninguna escritura; actualizando se puede confirmar', () => {
    const s = crearSemilla()
    const viejo = nuevaSolicitud(s, 'OP-2')
    const s2 = aplicar(s, nuevaSolicitud(s, 'OP-OTRA', { unidadId: 'UNI-DOMO' }))
    const antes = JSON.stringify(s2)
    const r = despachar(s2, viejo)
    expect(r.error.codigo).toBe('CONFLICTO_REVISION')
    expect(r.error.mensaje).toMatch(/revisión 5.*vigente es 6/)
    expect(JSON.stringify(s2)).toBe(antes)
    const r2 = despachar(s2, { ...viejo, revisionEsperada: s2.revision })
    expect(r2.ok).toBe(true)
  })
  it('requisito inválido conserva el estado y dice qué falló', () => {
    const s = crearSemilla()
    const antes = JSON.stringify(s)
    const r = despachar(s, nuevaSolicitud(s, 'OP-3', { huespedes: 3 }))
    expect(r.error.codigo).toBe('CAPACIDAD_EXCEDIDA')
    expect(r.error.mensaje).toMatch(/admite hasta 2/)
    expect(JSON.stringify(s)).toBe(antes)
  })
})

describe('3. Fallo del adaptador de guardado', () => {
  it('antes del commit: estado anterior intacto; reintentar guarda una sola operación', () => {
    const ad = adaptadorMemoria()
    const { estado: s } = cargarEstado(ad)
    const guardadoAntes = ad.datos[CLAVE]
    const c = nuevaSolicitud(s, 'OP-4')
    ad.fallar(1)
    const r = ejecutarYGuardar(s, c, ad)
    expect(r.ok).toBe(false)
    expect(r.error.codigo).toBe('ERROR_GUARDADO')
    expect(r.estado).toBe(s)
    expect(ad.datos[CLAVE]).toBe(guardadoAntes)
    const r2 = ejecutarYGuardar(s, c, ad) // mismo id
    expect(r2.ok).toBe(true)
    const r3 = ejecutarYGuardar(r2.estado, c, ad) // doble envío
    expect(r3.repetido).toBe(true)
    const persistido = JSON.parse(ad.datos[CLAVE])
    expect(persistido.comandos.filter((x) => x.id === 'OP-4')).toHaveLength(1)
    expect(persistido.revision).toBe(s.revision + 1)
  })
})

describe('4. Migración v1 → v2 y copias inválidas', () => {
  const v1 = () => {
    const s = crearSemilla()
    return { schemaVersion: 1, entidades: s.entidades }
  }
  it('migrar conserva ids y cantidades', () => {
    const orig = v1()
    const r = leerCopia(JSON.stringify(orig))
    expect(r.ok).toBe(true)
    expect(r.migrada).toBe(true)
    expect(r.estado.revision).toBe(1)
    expect(r.estado.eventos).toEqual([])
    expect(r.estado.comandos).toEqual([])
    for (const k of ['catalogo', 'solicitudes', 'reservas', 'propuestas']) {
      expect(r.estado.entidades[k].map((x) => x.id)).toEqual(orig.entidades[k].map((x) => x.id))
    }
    expect(r.estado.entidades.reservas[0].huespedes).toBe(orig.entidades.reservas[0].huespedes)
  })
  it('referencia inexistente o formato truncado deja intacto el estado previo', () => {
    const ad = adaptadorMemoria()
    cargarEstado(ad)
    const previo = ad.datos[CLAVE]
    const roto = v1()
    roto.entidades.reservas[0].solicitudId = 'SOL-9999'
    const r1 = restaurarCopia(JSON.stringify(roto), ad)
    expect(r1.ok).toBe(false)
    expect(r1.error.mensaje).toMatch(/SOL-9999/)
    const r2 = restaurarCopia(JSON.stringify(v1()).slice(0, 200), ad)
    expect(r2.error.codigo).toBe('COPIA_TRUNCADA')
    const dup = v1()
    dup.entidades.solicitudes.push({ ...dup.entidades.solicitudes[0] })
    expect(restaurarCopia(JSON.stringify(dup), ad).error.mensaje).toMatch(/duplicado/)
    expect(restaurarCopia('{"schemaVersion":7}', ad).error.codigo).toBe('VERSION_DESCONOCIDA')
    expect(ad.datos[CLAVE]).toBe(previo)
  })
  it('una copia guardada inválida no se resiembra sola', () => {
    const ad = adaptadorMemoria({ [CLAVE]: '{"schemaVersion":2,"revi' })
    const r = cargarEstado(ad)
    expect(r.ok).toBe(false)
    expect(ad.datos[CLAVE]).toBe('{"schemaVersion":2,"revi')
  })
})

describe('Flujo completo, permisos y propuestas', () => {
  const flujo = () => {
    let s = crearSemilla()
    s = aplicar(s, nuevaSolicitud(s, 'F-1'))
    const id = s.entidades.solicitudes.at(-1).id
    s = aplicar(s, cmd({ id: 'F-2', tipo: 'tomarEnRevision', entidad: 'solicitud', entidadId: id, perfil: 'revisor', revisionEsperada: s.revision }))
    s = aplicar(s, cmd({ id: 'F-3', tipo: 'resolverSolicitud', entidad: 'solicitud', entidadId: id, perfil: 'revisor', revisionEsperada: s.revision }))
    return { s, id }
  }
  it('borrador → revisión → confirmación → reserva con precio congelado', () => {
    const { s, id } = flujo()
    const sol = s.entidades.solicitudes.find((x) => x.id === id)
    expect(sol.estado).toBe('Resuelta')
    const res = s.entidades.reservas.find((r) => r.id === sol.reservaId)
    expect(res.precioCongelado.total).toBe(240000 * 2 + 28000 * 2)
    expect(conciliar(s).todoCoincide).toBe(true)
  })
  it('los estados finales no se editan ni vuelven a consumir', () => {
    const { s, id } = flujo()
    const r = despachar(s, cmd({ id: 'F-4', tipo: 'anularSolicitud', entidad: 'solicitud', entidadId: id, perfil: 'revisor', revisionEsperada: s.revision, datos: { motivo: 'Prueba de anulación' } }))
    expect(r.error.codigo).toBe('TRANSICION_INVALIDA')
  })
  it('confirmar revalida cupos: dos solicitudes para las mismas noches, solo una se confirma', () => {
    let s = crearSemilla()
    s = aplicar(s, nuevaSolicitud(s, 'G-1'))
    s = aplicar(s, nuevaSolicitud(s, 'G-2', { entrada: '2027-01-11', salida: '2027-01-13' }))
    const [a, b] = s.entidades.solicitudes.slice(-2).map((x) => x.id)
    for (const [i, id] of [a, b].entries()) s = aplicar(s, cmd({ id: `G-R${i}`, tipo: 'tomarEnRevision', entidadId: id, perfil: 'revisor', revisionEsperada: s.revision }))
    s = aplicar(s, cmd({ id: 'G-OK', tipo: 'resolverSolicitud', entidadId: a, perfil: 'revisor', revisionEsperada: s.revision }))
    const antes = JSON.stringify(s)
    const r = despachar(s, cmd({ id: 'G-NO', tipo: 'resolverSolicitud', entidadId: b, perfil: 'revisor', revisionEsperada: s.revision }))
    expect(r.error.codigo).toBe('SIN_DISPONIBILIDAD')
    expect(r.error.mensaje).toMatch(/2027-01-11/)
    expect(JSON.stringify(s)).toBe(antes)
    // La creación ya chequea: una tercera para esas noches se rechaza de entrada
    expect(despachar(s, nuevaSolicitud(s, 'G-3')).error.codigo).toBe('SIN_DISPONIBILIDAD')
  })
  it('anular exige motivo', () => {
    const s = crearSemilla()
    const r = despachar(s, cmd({ id: 'A-1', tipo: 'anularSolicitud', entidad: 'solicitud', entidadId: 'SOL-0002', perfil: 'revisor', revisionEsperada: s.revision, datos: { motivo: '' } }))
    expect(r.error.codigo).toBe('DATO_FALTANTE')
  })
  it('Auditor no cambia datos aunque invoque el motor directo', () => {
    const s = crearSemilla()
    for (const tipo of ['crearSolicitud', 'tomarEnRevision', 'decidirPropuesta', 'crearPropuesta']) {
      const r = despachar(s, cmd({ id: `AUD-${tipo}`, tipo, entidad: 'solicitud', entidadId: 'SOL-0002', perfil: 'auditor', revisionEsperada: s.revision, datos: {} }))
      expect(r.error.codigo).toBe('SIN_PERMISO')
    }
  })
  it('Operación no puede resolver ni decidir; Revisor no puede crear solicitudes', () => {
    const s = crearSemilla()
    expect(despachar(s, cmd({ id: 'X-1', tipo: 'tomarEnRevision', entidadId: 'SOL-0002', perfil: 'operacion', revisionEsperada: s.revision })).error.codigo).toBe('SIN_PERMISO')
    expect(despachar(s, cmd({ id: 'X-2', tipo: 'decidirPropuesta', entidadId: 'PROP-0001', perfil: 'operacion', revisionEsperada: s.revision, datos: { decision: 'aprobar' } })).error.codigo).toBe('SIN_PERMISO')
    expect(despachar(s, { ...nuevaSolicitud(s, 'X-3'), actor: { id: 'rev-tomas', perfil: 'revisor' } }).error.codigo).toBe('SIN_PERMISO')
  })
  it('una propuesta no mueve recursos y su creador no puede aprobarla', () => {
    let s = crearSemilla()
    const reservasAntes = JSON.stringify(s.entidades.reservas)
    s = aplicar(s, cmd({ id: 'P-1', tipo: 'crearPropuesta', perfil: 'revisor', revisionEsperada: s.revision, datos: { entidad: 'reserva', registroId: 'RES-0001', cambios: { liberar: true }, motivo: 'La pareja canceló por enfermedad' } }))
    expect(JSON.stringify(s.entidades.reservas)).toBe(reservasAntes)
    const prop = s.entidades.propuestas.at(-1)
    const r = despachar(s, cmd({ id: 'P-2', tipo: 'decidirPropuesta', entidadId: prop.id, perfil: 'revisor', revisionEsperada: s.revision, datos: { decision: 'aprobar' } }))
    expect(r.error.codigo).toBe('CREADOR_NO_DECIDE')
  })
  it('corrección autorizada crea un ajuste vinculado y no reescribe antecedentes', () => {
    let s = crearSemilla()
    const eventosAntes = structuredClone(s.eventos)
    s = aplicar(s, cmd({ id: 'C-1', tipo: 'crearPropuesta', perfil: 'operacion', revisionEsperada: s.revision, datos: { entidad: 'reserva', registroId: 'RES-0001', cambios: { liberar: true }, motivo: 'La pareja canceló por enfermedad' } }))
    const prop = s.entidades.propuestas.at(-1)
    s = aplicar(s, cmd({ id: 'C-2', tipo: 'decidirPropuesta', entidadId: prop.id, perfil: 'revisor', revisionEsperada: s.revision, datos: { decision: 'aprobar' } }))
    const res = s.entidades.reservas.find((r) => r.id === 'RES-0001')
    expect(res.estado).toBe('liberada')
    expect(res.precioCongelado.total).toBe(crearSemilla().entidades.reservas[0].precioCongelado.total)
    const aju = s.entidades.ajustes.at(-1)
    expect(aju.propuestaId).toBe(prop.id)
    expect(aju.antes).toEqual({ liberar: 'reservada' })
    expect(s.eventos.slice(0, eventosAntes.length)).toEqual(eventosAntes)
    const pr = s.entidades.propuestas.find((p) => p.id === prop.id)
    expect(pr.creador).not.toBe(pr.decisor)
    const c = conciliar(s)
    expect(c.todoCoincide).toBe(true)
    expect(c.ficha.importeConfirmado).toBe(0)
  })
  it('aprobar con versión de partida vieja da conflicto', () => {
    let s = crearSemilla()
    s = aplicar(s, cmd({ id: 'V-1', tipo: 'crearPropuesta', perfil: 'operacion', revisionEsperada: s.revision, datos: { entidad: 'solicitud', registroId: 'SOL-0002', cambios: { huespedes: 1 }, motivo: 'Viaja una sola persona' } }))
    const otra = s.entidades.propuestas.at(-1)
    s = aplicar(s, cmd({ id: 'V-2', tipo: 'decidirPropuesta', entidadId: 'PROP-0001', perfil: 'revisor', revisionEsperada: s.revision, datos: { decision: 'aprobar' } }))
    const r = despachar(s, cmd({ id: 'V-3', tipo: 'decidirPropuesta', entidadId: otra.id, perfil: 'revisor', revisionEsperada: s.revision, datos: { decision: 'aprobar' } }))
    expect(r.error.codigo).toBe('VERSION_DESACTUALIZADA')
  })
  it('precio histórico congelado; los cálculos nuevos usan el precio vigente', () => {
    let s = crearSemilla()
    s = aplicar(s, cmd({ id: 'PR-1', tipo: 'crearPropuesta', perfil: 'operacion', revisionEsperada: s.revision, datos: { entidad: 'catalogo', registroId: 'UNI-BURBUJA', cambios: { precio: 230000 }, motivo: 'Actualización de tarifa' } }))
    s = aplicar(s, cmd({ id: 'PR-2', tipo: 'decidirPropuesta', entidadId: s.entidades.propuestas.at(-1).id, perfil: 'revisor', revisionEsperada: s.revision, datos: { decision: 'aprobar' } }))
    expect(s.entidades.reservas[0].precioCongelado.lineas[0].unitario).toBe(210000)
    s = aplicar(s, nuevaSolicitud(s, 'PR-3', { unidadId: 'UNI-BURBUJA', itemIds: [], entrada: '2027-02-01', salida: '2027-02-02' }))
    expect(s.entidades.solicitudes.at(-1).instantanea.importeOrientativo).toBe(230000)
  })
})

describe('5. Reloj fijo, límites inclusivos e indicadores', () => {
  it('estadía no se marca cumplida antes de la entrada (límite inclusivo el día de entrada)', () => {
    const s = crearSemilla()
    const antes = despachar(s, armarComando({ id: 'E-1', tipo: 'registrarEstadia', entidadId: 'RES-0001', perfil: 'operacion', revisionEsperada: s.revision, instante: '2026-12-17T23:59:00.000Z' }))
    expect(antes.error.codigo).toBe('ANTES_DE_LA_ENTRADA')
    const justo = despachar(s, armarComando({ id: 'E-2', tipo: 'registrarEstadia', entidadId: 'RES-0001', perfil: 'operacion', revisionEsperada: s.revision, instante: '2026-12-18T00:00:00.000Z' }))
    expect(justo.ok).toBe(true)
  })
  it('sin solicitudes cerradas no hay tasa (Sin datos, no 0%)', () => {
    const s = crearSemilla()
    const i = indicadores(s.entidades, { unidadId: 'UNI-DOMO' }, s.entidades.config.temporada)
    expect(i.tasaResolucion).toBeNull()
    expect(i.promedioNoches).toBeNull()
    const todas = indicadores(s.entidades, {}, s.entidades.config.temporada)
    expect(todas.tasaResolucion).toBe(1)
    expect(todas.promedioNoches).toBe(2)
  })
  it('la conciliación filtrada coincide con la exportación filtrada', () => {
    const s = crearSemilla()
    const c = conciliar(s, { unidadId: 'UNI-BURBUJA' })
    expect(c.todoCoincide).toBe(true)
    expect(c.filas[0].exportacion).toBe(c.filas[0].ficha)
  })
})
