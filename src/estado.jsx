import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { leerCopia } from './domain/esquema.js'
import { LISTA_VACIA } from './domain/lista.js'
import { armarComando } from './domain/motor.js'
import { adaptadorLocal, cargarEstado, CLAVE, CLAVE_LISTA, ejecutarYGuardar, restaurarCopia } from './domain/persistencia.js'
import { crearSemilla } from './domain/semilla.js'

const Ctx = createContext(null)
const CLAVE_PERFIL = 'glamping-inspira:perfil'

const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : `op-${Date.now()}-${Math.random().toString(16).slice(2)}`)

function leerLista() {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_LISTA))
    if (v && typeof v === 'object' && Array.isArray(v.itemIds)) return { ...LISTA_VACIA, ...v }
  } catch { /* lista dañada: arrancamos vacía sin tocar el estado de dominio */ }
  return { ...LISTA_VACIA }
}

export function ProveedorEstado({ children }) {
  const adaptador = useMemo(() => adaptadorLocal(), [])
  const [carga] = useState(() => cargarEstado(adaptador))
  const [estado, setEstado] = useState(carga.ok ? carga.estado : null)
  const [errorCarga, setErrorCarga] = useState(carga.ok ? null : carga)
  const [perfil, setPerfilRaw] = useState(() => localStorage.getItem(CLAVE_PERFIL) || 'operacion')
  const [lista, setListaRaw] = useState(leerLista)
  const [aviso, setAviso] = useState(carga.migrada ? { tipo: 'info', texto: 'Actualizamos tus datos guardados al formato nuevo (v2).' } : null)
  const [falloSimulado, setFalloSimulado] = useState(false)
  // Revisión que esta pestaña ya mostró y revisó. Los comandos la mandan como revisión esperada.
  const [revisionVista, setRevisionVista] = useState(estado?.revision ?? 0)
  const estadoRef = useRef(estado)
  estadoRef.current = estado
  const hayCambiosExternos = estado && estado.revision !== revisionVista

  // Si otra pestaña guarda, traemos la versión nueva: los borradores abiertos quedan con su revisión vieja.
  useEffect(() => {
    const h = (e) => {
      if (e.key === CLAVE && e.newValue) {
        const r = leerCopia(e.newValue)
        if (r.ok) setEstado(r.estado)
      }
      if (e.key === CLAVE_LISTA) setListaRaw(leerLista())
    }
    window.addEventListener('storage', h)
    return () => window.removeEventListener('storage', h)
  }, [])

  const setLista = useCallback((fn) => {
    setListaRaw((prev) => {
      const next = typeof fn === 'function' ? fn(prev) : fn
      try {
        localStorage.setItem(CLAVE_LISTA, JSON.stringify(next))
      } catch {
        setAviso({ tipo: 'error', texto: 'No pudimos guardar tu lista en este navegador. Los cambios siguen en pantalla.' })
      }
      return next
    })
  }, [])

  const setPerfil = useCallback((p) => {
    setPerfilRaw(p)
    try { localStorage.setItem(CLAVE_PERFIL, p) } catch { /* no crítico */ }
  }, [])

  /** Ejecuta un comando del perfil activo y persiste. Devuelve el resultado del motor. */
  const ejecutar = useCallback(
    (parcial) => {
      const cmd = armarComando({ revisionEsperada: revisionVista, ...parcial, perfil, instante: new Date().toISOString() })
      const r = ejecutarYGuardar(estadoRef.current, cmd, adaptador)
      setFalloSimulado(adaptador.falloPendiente)
      if (r.ok && !r.repetido) {
        estadoRef.current = r.estado
        setEstado(r.estado)
        setRevisionVista(r.estado.revision)
      }
      return r
    },
    [perfil, adaptador, revisionVista],
  )

  /** La persona revisó los datos nuevos: desde ahora sus comandos parten de la revisión vigente. */
  const marcarRevisado = useCallback(() => setRevisionVista(estadoRef.current?.revision ?? 0), [])

  /** Demo: otra pestaña agrega una nota (escribe en la misma clave) sin que esta pestaña lo haya revisado. */
  const simularCambioExterno = useCallback(() => {
    const actual = estadoRef.current
    const sol = actual.entidades.solicitudes.find((s) => s.estado === 'Recibida' || s.estado === 'En revisión')
    if (!sol) return { ok: false, error: { mensaje: 'No hay solicitudes abiertas para simular el cambio.' } }
    const cmd = armarComando({ id: nuevoId(), tipo: 'agregarNota', entidad: 'solicitud', entidadId: sol.id, perfil: 'revisor', revisionEsperada: actual.revision, datos: { texto: 'Nota cargada desde otra pestaña (simulación).' }, instante: new Date().toISOString() })
    const r = ejecutarYGuardar(actual, cmd, adaptador)
    if (r.ok) setEstado(r.estado)
    return r
  }, [adaptador])

  const simularFallo = useCallback(() => {
    adaptador.simularFallo()
    setFalloSimulado(true)
  }, [adaptador])

  const restaurar = useCallback(
    (texto) => {
      const r = restaurarCopia(texto, adaptador)
      if (r.ok) {
        setEstado(r.estado)
        setRevisionVista(r.estado.revision)
        setErrorCarga(null)
      }
      return r
    },
    [adaptador],
  )

  const reiniciarConSemilla = useCallback(() => restaurar(JSON.stringify(crearSemilla())), [restaurar])

  const valor = {
    estado, errorCarga, perfil, setPerfil, lista, setLista, ejecutar, aviso, setAviso,
    simularFallo, falloSimulado, restaurar, reiniciarConSemilla, nuevoId,
    revisionVista, hayCambiosExternos, marcarRevisado, simularCambioExterno,
  }
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export const useApp = () => useContext(Ctx)

/** Id de operación estable: se reutiliza hasta que el guardado sale bien, así un reintento no duplica efectos. */
export function useOperacion() {
  const { nuevoId: gen } = useApp()
  const [id, setId] = useState(gen)
  const exito = useCallback(() => setId(gen()), [gen])
  return { id, exito }
}
