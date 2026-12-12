import { pesos } from './dinero.js'
import { fechaCorta, sumarDias } from './fechas.js'
import { calcularTotal } from './lista.js'

/** Arma el texto de la consulta. No envía nada: la persona decide compartirlo. */
export function armarMensaje(lista, catalogo, personas = 2) {
  const { lineas, total } = calcularTotal(lista, catalogo, personas)
  const salida = sumarDias(lista.llegada, lista.noches)
  const unidad = lineas.find((l) => l.tipo === 'unidad')
  const servicios = lineas.filter((l) => l.tipo === 'servicio')
  const excursiones = lineas.filter((l) => l.tipo === 'excursion')
  const r = []
  r.push('¡Hola! Quiero consultar por una estadía en Glamping Inspira.')
  r.push('')
  r.push(`Llegada: ${fechaCorta(lista.llegada)}`)
  r.push(`Noches: ${lista.noches} (salida ${fechaCorta(salida)})`)
  r.push(`Huéspedes: ${lista.huespedes}`)
  r.push('')
  if (unidad) r.push(`Unidad: ${unidad.nombre} — ${pesos(unidad.unitario)} x ${unidad.cantidad} noches = ${pesos(unidad.subtotal)}`)
  if (servicios.length) r.push(`Servicios: ${servicios.map((s) => `${s.nombre} (incluido)`).join(', ')}`)
  for (const e of excursiones) r.push(`Excursión: ${e.nombre} — ${e.unitario ? `${pesos(e.unitario)} x ${e.cantidad} personas = ${pesos(e.subtotal)}` : 'sin cargo'}`)
  r.push('')
  r.push(`Total estimado: ${pesos(total)}`)
  r.push('Precios orientativos, a confirmar.')
  return r.join('\n')
}

/** Enlace para compartir por WhatsApp (sin número: la persona elige el chat). */
export const enlaceWhatsApp = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`
