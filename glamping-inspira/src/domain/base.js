import { CATALOGO_INICIAL, CONFIG_INICIAL } from './catalogo.js'

/** Estado vacío (revisión 0) con el catálogo comercial del briefing. */
export const estadoBase = () => ({
  schemaVersion: 2,
  revision: 0,
  entidades: {
    config: structuredClone(CONFIG_INICIAL),
    catalogo: structuredClone(CATALOGO_INICIAL),
    solicitudes: [],
    reservas: [],
    propuestas: [],
    ajustes: [],
  },
  eventos: [],
  comandos: [],
})

// Antecedentes sintéticos que explican el estado inicial. Se aplicaron una vez para generar
// semilla.json (npm run semilla) y NO se vuelven a ejecutar al cargar la app.
const op = { id: 'op-lucia', perfil: 'operacion' }
const rev = { id: 'rev-tomas', perfil: 'revisor' }
export const COMANDOS_SEMILLA = [
  { id: 'CMD-SEM-0001', tipo: 'crearSolicitud', entidad: 'solicitud', entidadId: null, actor: op, instante: '2026-11-20T17:05:00.000Z', revisionEsperada: 0,
    datos: { persona: { nombre: 'Vera Lagos (demo)' }, unidadId: 'UNI-BURBUJA', itemIds: ['SER-JACUZZI', 'EXC-CASCADA'], entrada: '2026-12-18', salida: '2026-12-20', huespedes: 2 } },
  { id: 'CMD-SEM-0002', tipo: 'tomarEnRevision', entidad: 'solicitud', entidadId: 'SOL-0001', actor: rev, instante: '2026-11-21T12:30:00.000Z', revisionEsperada: 1, datos: {} },
  { id: 'CMD-SEM-0003', tipo: 'resolverSolicitud', entidad: 'solicitud', entidadId: 'SOL-0001', actor: rev, instante: '2026-11-21T13:10:00.000Z', revisionEsperada: 2, datos: {} },
  { id: 'CMD-SEM-0004', tipo: 'crearSolicitud', entidad: 'solicitud', entidadId: null, actor: op, instante: '2026-11-28T20:45:00.000Z', revisionEsperada: 3,
    datos: { persona: { nombre: 'Iván Correa (demo)' }, unidadId: 'UNI-DOMO', itemIds: ['EXC-SIETELAGOS', 'EXC-ARRAYANES'], entrada: '2027-01-05', salida: '2027-01-08', huespedes: 2 } },
  { id: 'CMD-SEM-0005', tipo: 'crearSolicitud', entidad: 'solicitud', entidadId: null, actor: op, instante: '2026-12-03T15:20:00.000Z', revisionEsperada: 4,
    datos: { persona: { nombre: 'Sofía Ríos (demo)' }, unidadId: 'UNI-PIRAMIDE', itemIds: ['SER-FOGON', 'EXC-CORRENTOSO'], entrada: '2027-02-12', salida: '2027-02-14', huespedes: 2 } },
]
// El sexto comando se rechazó (supera la capacidad) y no produjo evento de dominio.
export const COMANDO_RECHAZADO_SEMILLA = {
  id: 'CMD-SEM-0006', tipo: 'crearSolicitud', entidad: 'solicitud', entidadId: null, actor: op, instante: '2026-12-05T18:00:00.000Z', revisionEsperada: 5,
  datos: { persona: { nombre: 'Familia Duarte (demo)' }, unidadId: 'UNI-DOMO', itemIds: [], entrada: '2027-01-20', salida: '2027-01-23', huespedes: 4 },
}
export const PROPUESTAS_SEMILLA = [
  { id: 'PROP-0001', entidad: 'solicitud', registroId: 'SOL-0002', versionPartida: 1, cambios: { salida: '2027-01-09' }, motivo: 'La pareja pidió sumar una noche más.',
    creador: 'op-lucia', creadaEn: '2026-12-06T14:00:00.000Z', estado: 'pendiente', decision: null, decisor: null, decididaEn: null, motivoDecision: null },
  { id: 'PROP-0002', entidad: 'solicitud', registroId: 'SOL-0003', versionPartida: 1, cambios: { huespedes: 3 }, motivo: 'Quieren sumar a su hijo adolescente.',
    creador: 'op-lucia', creadaEn: '2026-12-04T11:00:00.000Z', estado: 'rechazada', decision: 'rechazar', decisor: 'rev-tomas', decididaEn: '2026-12-04T16:30:00.000Z',
    motivoDecision: 'La Pirámide admite hasta 2 huéspedes.' },
]
