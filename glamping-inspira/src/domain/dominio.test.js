import { describe, expect, it } from 'vitest'
import { filtrarCatalogo, normalizar } from './busqueda.js'
import { CATALOGO_INICIAL, CONFIG_INICIAL } from './catalogo.js'
import { consultarDisponibilidad } from './disponibilidad.js'
import { esVerano, listaNoches, nochesEntre } from './fechas.js'
import { agregarALista, calcularTotal, LISTA_VACIA, vaciarLista, validarConsulta } from './lista.js'
import { armarMensaje, enlaceWhatsApp } from './mensaje.js'

const T = CONFIG_INICIAL.temporada
const cat = CATALOGO_INICIAL
const domo = cat.find((i) => i.id === 'UNI-DOMO')

describe('Buscador y filtros', () => {
  it('«piramide» sin tilde encuentra la Pirámide de vidrio', () => {
    const r = filtrarCatalogo(cat, { texto: 'piramide', temporada: T })
    expect(r.map((i) => i.nombre)).toContain('Pirámide de vidrio')
    expect(normalizar('PIRÁMIDE')).toBe('piramide')
  })
  it('busca también en la descripción', () => {
    expect(filtrarCatalogo(cat, { texto: 'salamandra', temporada: T }).map((i) => i.id)).toEqual(['UNI-DOMO'])
  })
  it('tipo + texto muestra solo lo que cumple las dos cosas', () => {
    const r = filtrarCatalogo(cat, { texto: 'jacuzzi', tipo: 'servicio', temporada: T })
    expect(r.map((i) => i.id)).toEqual(['SER-JACUZZI']) // la Burbuja menciona el jacuzzi pero es unidad
    expect(filtrarCatalogo(cat, { texto: 'jacuzzi', tipo: 'unidad', temporada: T }).map((i) => i.id)).toEqual(['UNI-BURBUJA'])
  })
  it('con disponibilidad activa, llegada en noviembre oculta «Solo en verano»', () => {
    const nov = filtrarCatalogo(cat, { soloDisponibles: true, llegada: '2026-11-15', temporada: T })
    expect(nov.some((i) => i.soloVerano)).toBe(false)
    expect(nov.length).toBe(cat.length - 2)
    const ene = filtrarCatalogo(cat, { soloDisponibles: true, llegada: '2027-01-10', temporada: T })
    expect(ene.length).toBe(cat.length)
  })
  it('«Solo verano» = 1 dic al último día de febrero', () => {
    expect(esVerano('2026-11-30')).toBe(false)
    expect(esVerano('2026-12-01')).toBe(true)
    expect(esVerano('2027-02-28')).toBe(true)
    expect(esVerano('2027-03-01')).toBe(false)
  })
})

describe('Lista de interés y total', () => {
  it('una unidad y dos servicios; el total se recalcula con las noches', () => {
    let l = { ...LISTA_VACIA }
    l = agregarALista(l, domo).lista
    l = agregarALista(l, cat.find((i) => i.id === 'SER-JACUZZI')).lista
    l = agregarALista(l, cat.find((i) => i.id === 'SER-FOGON')).lista
    expect(calcularTotal({ ...l, noches: 2 }, cat).total).toBe(370000)
    expect(calcularTotal({ ...l, noches: 3 }, cat).total).toBe(555000)
  })
  it('excursiones por 2 personas; servicios incluidos suman cero; vaciar vuelve a cero', () => {
    let l = { ...LISTA_VACIA, noches: 2 }
    l = agregarALista(l, cat.find((i) => i.id === 'UNI-BURBUJA')).lista
    l = agregarALista(l, cat.find((i) => i.id === 'EXC-CASCADA')).lista
    l = agregarALista(l, cat.find((i) => i.id === 'EXC-CORRENTOSO')).lista
    expect(calcularTotal(l, cat).total).toBe(210000 * 2 + 28000 * 2)
    expect(calcularTotal(vaciarLista(l), cat).total).toBe(0)
  })
  it('elegir otra unidad reemplaza la anterior con aviso', () => {
    const a = agregarALista({ ...LISTA_VACIA }, domo).lista
    const r = agregarALista(a, cat.find((i) => i.id === 'UNI-PIRAMIDE'))
    expect(r.lista.unidadId).toBe('UNI-PIRAMIDE')
    expect(r.aviso).toEqual({ tipo: 'reemplazo', anterior: 'UNI-DOMO', nueva: 'UNI-PIRAMIDE' })
  })
  it('fuera de temporada la consulta no se arma', () => {
    const l = { ...LISTA_VACIA, unidadId: 'UNI-DOMO', llegada: '2027-05-10' }
    expect(validarConsulta(l, cat, T).join(' ')).toMatch(/fuera de temporada/)
    expect(validarConsulta({ ...l, llegada: '2026-11-01' }, cat, T)).toEqual([])
    expect(validarConsulta({ ...l, llegada: '2027-03-28', noches: 1 }, cat, T)).toEqual([]) // cierre inclusivo
    expect(validarConsulta({ ...l, llegada: '2027-03-28', noches: 2 }, cat, T).length).toBe(1)
  })
  it('el texto de WhatsApp incluye fecha, noches, ítems y total', () => {
    const l = { unidadId: 'UNI-BURBUJA', itemIds: ['SER-JACUZZI', 'EXC-ARRAYANES'], llegada: '2027-01-10', noches: 2, huespedes: 2 }
    const t = armarMensaje(l, cat)
    expect(t).toContain('Llegada: 10/01/2027')
    expect(t).toContain('Noches: 2')
    expect(t).toContain('Burbuja transparente')
    expect(t).toContain('Jacuzzi exterior compartido (incluido)')
    expect(t).toContain('Bosque de Arrayanes')
    expect(t).toContain('Total estimado: $524.000')
    expect(enlaceWhatsApp(t)).toMatch(/^https:\/\/wa\.me\/\?text=/)
  })
})

describe('Caso «Domos por intervalo y ocupación»', () => {
  // Fixture aislada con datos sintéticos.
  const reservas = [{ id: 'R-1', unidadId: 'UNI-DOMO', entrada: '2027-01-10', salida: '2027-01-12', huespedes: 2, estado: 'reservada' }]
  it('una estancia del 10 al 12 ocupa las noches 10 y 11', () => {
    expect(listaNoches('2027-01-10', '2027-01-12')).toEqual(['2027-01-10', '2027-01-11'])
    expect(nochesEntre('2027-01-10', '2027-01-12')).toBe(2)
  })
  it('otra que entra el 12 no se solapa por noches', () => {
    const r = consultarDisponibilidad({ unidad: domo, entrada: '2027-01-12', salida: '2027-01-14', huespedes: 2, reservas, temporada: T })
    expect(r.ok).toBe(true)
  })
  it('pero exceder huéspedes sigue bloqueado', () => {
    const r = consultarDisponibilidad({ unidad: domo, entrada: '2027-01-12', salida: '2027-01-14', huespedes: 3, reservas, temporada: T })
    expect(r.ok).toBe(false)
    expect(r.errores.map((e) => e.codigo)).toEqual(['CAPACIDAD_EXCEDIDA'])
  })
  it('una que entra el 11 sí se solapa', () => {
    const r = consultarDisponibilidad({ unidad: domo, entrada: '2027-01-11', salida: '2027-01-13', huespedes: 2, reservas, temporada: T })
    expect(r.errores.map((e) => e.codigo)).toEqual(['SIN_DISPONIBILIDAD'])
  })
})
