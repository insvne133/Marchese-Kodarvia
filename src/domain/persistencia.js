// Persistencia en localStorage con adaptador inyectable (para forzar fallos en pruebas y en la demo).
import { leerCopia } from './esquema.js'
import { despachar } from './motor.js'
import { crearSemilla } from './semilla.js'

export const CLAVE = 'glamping-inspira:estado'
export const CLAVE_LISTA = 'glamping-inspira:lista'

export function adaptadorLocal() {
  let fallarProxima = false
  return {
    getItem: (k) => window.localStorage.getItem(k),
    setItem: (k, v) => {
      if (fallarProxima) {
        fallarProxima = false
        throw new Error('Fallo simulado del adaptador de guardado')
      }
      window.localStorage.setItem(k, v)
    },
    simularFallo: () => (fallarProxima = true),
    get falloPendiente() { return fallarProxima },
  }
}

export function adaptadorMemoria(inicial = {}) {
  const datos = { ...inicial }
  let fallos = 0
  return {
    datos,
    getItem: (k) => (k in datos ? datos[k] : null),
    setItem: (k, v) => {
      if (fallos > 0) {
        fallos--
        throw new Error('Fallo simulado del adaptador de guardado')
      }
      datos[k] = v
    },
    fallar: (n = 1) => (fallos = n),
    escrituras: () => Object.keys(datos).length,
  }
}

/** Carga: siembra solo si no existe la clave. Una copia inválida NO se resiembra. */
export function cargarEstado(adaptador) {
  const raw = adaptador.getItem(CLAVE)
  if (raw === null || raw === undefined) {
    const estado = crearSemilla()
    try {
      adaptador.setItem(CLAVE, JSON.stringify(estado))
    } catch {
      return { ok: true, estado, sembrado: true, sinGuardar: true }
    }
    return { ok: true, estado, sembrado: true }
  }
  const r = leerCopia(raw)
  if (!r.ok) return { ok: false, error: r.error, raw }
  if (r.migrada) {
    try {
      adaptador.setItem(CLAVE, JSON.stringify(r.estado))
    } catch {
      return { ok: true, estado: r.estado, migrada: true, sinGuardar: true }
    }
  }
  return { ok: true, estado: r.estado, migrada: !!r.migrada }
}

/**
 * Ejecuta un comando y persiste UNA vez. Recién si setItem funciona se informa éxito.
 * Si falla, se devuelve el estado anterior intacto para que la UI conserve el borrador y el mismo id.
 */
export function ejecutarYGuardar(estado, cmd, adaptador) {
  const r = despachar(estado, cmd)
  if (!r.ok || r.repetido) return r
  try {
    adaptador.setItem(CLAVE, JSON.stringify(r.estado))
  } catch {
    return { ok: false, estado, error: { codigo: 'ERROR_GUARDADO', mensaje: 'No se pudo guardar en este navegador. No se aplicó ningún cambio; tu borrador sigue acá y podés reintentar con la misma operación.' } }
  }
  return r
}

/** Restaurar desde copia: valida completa y solo toca la clave de esta app. */
export function restaurarCopia(texto, adaptador) {
  const r = leerCopia(texto)
  if (!r.ok) return r
  try {
    adaptador.setItem(CLAVE, JSON.stringify(r.estado))
  } catch {
    return { ok: false, error: { codigo: 'ERROR_GUARDADO', mensaje: 'No se pudo guardar la copia restaurada. El estado anterior sigue igual.' } }
  }
  return r
}
