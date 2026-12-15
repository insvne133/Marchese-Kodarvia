import { useEffect, useRef } from 'react'
import { pesos } from './domain/dinero.js'
import { calcularTotal } from './domain/lista.js'
import { PERFILES } from './domain/motor.js'
import { useApp } from './estado.jsx'
import Catalogo from './pantallas/Catalogo.jsx'
import Creditos from './pantallas/Creditos.jsx'
import Ficha from './pantallas/Ficha.jsx'
import Lista from './pantallas/Lista.jsx'
import Panel from './pantallas/Panel.jsx'
import Portada from './pantallas/Portada.jsx'
import Propuestas from './pantallas/Propuestas.jsx'
import Recuperacion from './pantallas/Recuperacion.jsx'
import SolicitudDetalle from './pantallas/SolicitudDetalle.jsx'
import Solicitudes from './pantallas/Solicitudes.jsx'
import { Aviso, cx, Icono, useRuta } from './ui.jsx'

const NAV = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/catalogo', texto: 'Catálogo' },
  { ruta: '/lista', texto: 'Mi lista' },
  { ruta: '/solicitudes', texto: 'Solicitudes' },
  { ruta: '/propuestas', texto: 'Propuestas' },
  { ruta: '/conciliacion', texto: 'Conciliación' },
]

function Encabezado({ ruta }) {
  const { perfil, setPerfil, lista } = useApp()
  const cantidad = (lista.unidadId ? 1 : 0) + lista.itemIds.length
  const activa = (r) => (r === '/' ? ruta === '/' : ruta.startsWith(r) || (r === '/catalogo' && ruta.startsWith('/item')))
  return (
    <header className="sticky top-0 z-30 border-b border-bosque/10 bg-arena/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-3">
        <a href="#/" className="flex items-center gap-2">
          <img src="./favicon.svg" alt="" className="size-8" />
          <span className="leading-tight">
            <span className="block font-titulo text-lg font-semibold text-bosque">Glamping Inspira</span>
            <span className="block text-[11px] text-tinta/70">by Visionnaire · catálogo</span>
          </span>
        </a>
        <label className="flex items-center gap-2 text-xs text-tinta/80">
          <span className="hidden sm:inline">Perfil de demo</span>
          <select
            value={perfil}
            onChange={(e) => setPerfil(e.target.value)}
            className="min-h-10 rounded-lg border border-bosque/25 bg-white px-2 text-sm font-bold text-bosque"
            aria-label="Perfil de demo (no es una cuenta real)"
          >
            {Object.values(PERFILES).map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </label>
      </div>
      <nav aria-label="Secciones" className="sin-barra mx-auto max-w-6xl overflow-x-auto px-2">
        <ul className="flex min-w-max gap-1 py-2">
          {NAV.map((n) => (
            <li key={n.ruta}>
              <a
                href={`#${n.ruta}`}
                aria-current={activa(n.ruta) ? 'page' : undefined}
                className={cx(
                  'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold',
                  activa(n.ruta) ? 'bg-bosque text-white' : 'text-bosque hover:bg-niebla',
                )}
              >
                {n.texto}
                {n.ruta === '/lista' && cantidad > 0 && (
                  <span className={cx('rounded-full px-1.5 text-xs', activa(n.ruta) ? 'bg-white text-bosque' : 'bg-dorado text-bosque')}>{cantidad}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

function BarraLista({ ruta }) {
  const { lista, estado } = useApp()
  const cantidad = (lista.unidadId ? 1 : 0) + lista.itemIds.length
  if (!cantidad || !(ruta.startsWith('/catalogo') || ruta.startsWith('/item'))) return null
  const { total } = calcularTotal(lista, estado.entidades.catalogo, estado.entidades.config.personasExcursion)
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:hidden">
      <a href="#/lista" className="flex min-h-12 items-center justify-between rounded-2xl bg-bosque px-4 text-white shadow-lg">
        <span className="flex items-center gap-2 font-bold"><Icono nombre="corazon" /> Mi lista · {cantidad}</span>
        <span className="font-bold">{pesos(total)}</span>
      </a>
    </div>
  )
}

function AvisoGlobal() {
  const { aviso, setAviso, hayCambiosExternos, marcarRevisado } = useApp()
  const ref = useRef(null)
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 6000)
    return () => clearTimeout(t)
  }, [aviso, setAviso])
  return (
    <div className="mx-auto max-w-6xl px-4" aria-live="polite" ref={ref}>
      {hayCambiosExternos && (
        <Aviso tipo="alerta" className="mt-3">
          Hay cambios guardados desde otra pestaña. Revisá los datos antes de seguir.{' '}
          <button type="button" className="font-bold underline" onClick={marcarRevisado}>Ya los revisé</button>
        </Aviso>
      )}
      {aviso && (
        <Aviso tipo={aviso.tipo} className="mt-3 flex items-start justify-between gap-3">
          <span>{aviso.texto}</span>
          <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar aviso" className="shrink-0"><Icono nombre="x" className="size-4" /></button>
        </Aviso>
      )}
    </div>
  )
}

export default function App() {
  const ruta = useRuta()
  const { estado, errorCarga } = useApp()
  if (!estado) return <Recuperacion error={errorCarga} />

  let pantalla
  const partes = ruta.split('/').filter(Boolean)
  if (ruta === '/') pantalla = <Portada />
  else if (partes[0] === 'catalogo') pantalla = <Catalogo />
  else if (partes[0] === 'item') pantalla = <Ficha id={decodeURIComponent(partes[1] ?? '')} />
  else if (partes[0] === 'lista') pantalla = <Lista />
  else if (partes[0] === 'solicitudes' && partes[1]) pantalla = <SolicitudDetalle id={decodeURIComponent(partes[1])} />
  else if (partes[0] === 'solicitudes') pantalla = <Solicitudes />
  else if (partes[0] === 'propuestas') pantalla = <Propuestas />
  else if (partes[0] === 'conciliacion') pantalla = <Panel />
  else if (partes[0] === 'creditos') pantalla = <Creditos />
  else pantalla = (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl">No encontramos esa página</h1>
      <a className="mt-4 inline-block font-bold text-lago underline" href="#/catalogo">Ir al catálogo</a>
    </div>
  )

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#principal" onClick={(e) => { e.preventDefault(); document.getElementById('principal')?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-2">
        Saltar al contenido
      </a>
      <Encabezado ruta={ruta} />
      <AvisoGlobal />
      <main id="principal" tabIndex={-1} className={cx('flex-1 outline-none', ruta === '/' ? '' : 'pb-24 sm:pb-10')}>
        {pantalla}
      </main>
      <BarraLista ruta={ruta} />
      <footer className="border-t border-bosque/10 bg-bosque text-niebla">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p><span className="font-titulo text-base text-white">Glamping Inspira</span> · Demo con datos de ejemplo. Sin reservas ni pagos reales.</p>
          <p className="flex gap-4">
            <a className="underline" href="#/creditos">Créditos de fotos</a>
            <span>Perfiles locales de demo, no son cuentas.</span>
          </p>
        </div>
      </footer>
    </div>
  )
}
