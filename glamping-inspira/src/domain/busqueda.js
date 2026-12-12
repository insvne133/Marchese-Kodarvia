import { enTemporada, esVerano } from './fechas.js'

/** Minúsculas y sin tildes: «Pirámide» y «piramide» quedan iguales. */
export const normalizar = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** ¿El ítem está disponible para una llegada dada? */
export function disponibleEn(item, llegada, temporada) {
  if (!enTemporada(llegada, temporada)) return false
  if (item.soloVerano && !esVerano(llegada)) return false
  return true
}

/**
 * Filtra el catálogo activo. El texto busca en nombre y descripción (sin mayúsculas ni tildes)
 * y se combina con el tipo y, si está activo, con la disponibilidad para la fecha de llegada.
 */
export function filtrarCatalogo(items, { texto = '', tipo = 'todos', soloDisponibles = false, llegada = '', temporada } = {}) {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean)
  return items.filter((it) => {
    if (it.archivado) return false
    if (tipo !== 'todos' && it.tipo !== tipo) return false
    if (palabras.length) {
      const pajar = normalizar(`${it.nombre} ${it.descripcion}`)
      if (!palabras.every((p) => pajar.includes(p))) return false
    }
    if (soloDisponibles && !disponibleEn(it, llegada, temporada)) return false
    return true
  })
}
