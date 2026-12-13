import { useEffect, useState } from 'react'
import { pesos } from './domain/dinero.js'
import { FOTOS, urlFoto } from './fotos.js'

export const cx = (...c) => c.filter(Boolean).join(' ')

export function useRuta() {
  const leer = () => (window.location.hash.replace(/^#/, '') || '/').split('?')[0]
  const [ruta, setRuta] = useState(leer)
  useEffect(() => {
    const h = () => {
      setRuta(leer())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return ruta
}

const ICONOS = {
  hoja: 'M5 19c0-8 5-14 14-14 0 9-6 14-14 14Zm0 0 7-7',
  agua: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z',
  fuego: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6Z',
  taza: 'M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm12 2h2a2 2 0 0 1 0 4h-2M7 3v2m4-2v2',
  parrilla: 'M4 10h16a8 8 0 0 1-16 0Zm4 8-2 3m10-3 2 3M8 6c0-1 1-1 1-2m3 2c0-1 1-1 1-2m3 2c0-1 1-1 1-2',
  casa: 'M3 11 12 4l9 7v9H3v-9Zm6 9v-6h6v6',
  lupa: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 5 5',
  corazon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z',
  enviar: 'M4 12 20 4l-4 16-4-7-8-1Z',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6 6 18',
  sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-13v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4',
  montana: 'M3 19 9 9l4 6 2-3 6 7H3Z',
  libro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h13',
  copiar: 'M9 9h10v10H9zM5 15V5h10',
  menos: 'M5 12h14',
  mas: 'M12 5v14M5 12h14',
}
export function Icono({ nombre, className = 'size-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICONOS[nombre] ?? ICONOS.hoja} />
    </svg>
  )
}

const ICONO_ITEM = { desayuno: 'taza', parrilla: 'parrilla', salon: 'libro', jacuzzi: 'agua', fogon: 'fuego' }
const FONDO_TIPO = { unidad: 'from-bosque to-bosque-2', servicio: 'from-dorado to-[#a88848]', excursion: 'from-lago to-lago-osc' }

/** Foto con licencia libre o, si el ítem no tiene, una ilustración sobria con la paleta. */
export function FotoItem({ item, className = '', prioridad = false }) {
  const url = urlFoto(item.foto)
  if (url) {
    return (
      <img src={url} alt={FOTOS[item.foto].alt} loading={prioridad ? 'eager' : 'lazy'} decoding="async" className={cx('h-full w-full object-cover', className)} />
    )
  }
  return (
    <div className={cx('flex h-full w-full items-center justify-center bg-gradient-to-br text-white/90', FONDO_TIPO[item.tipo], className)} role="img" aria-label={`Ilustración: ${item.nombre}`}>
      <Icono nombre={ICONO_ITEM[item.foto] ?? 'hoja'} className="size-14" />
    </div>
  )
}

export const ESTILO_TIPO = {
  unidad: 'bg-niebla text-bosque',
  servicio: 'bg-[#f1e7d3] text-[#6b5326]',
  excursion: 'bg-[#dbe9f1] text-lago-osc',
}
export function Etiqueta({ children, className = '' }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', className)}>{children}</span>
}

export function precioTexto(item) {
  if (item.precioTipo === 'incluido') return 'Incluido'
  if (item.precio === 0) return 'Sin cargo'
  if (item.precioTipo === 'noche') return `${pesos(item.precio)} / noche`
  return `${pesos(item.precio)} por persona`
}

export function Boton({ variante = 'primario', className = '', as: Comp = 'button', ...props }) {
  const v = {
    primario: 'bg-bosque text-white hover:bg-bosque-2 disabled:bg-bosque/40',
    lago: 'bg-lago text-white hover:bg-lago-osc disabled:bg-lago/40',
    secundario: 'bg-white text-bosque ring-1 ring-bosque/25 hover:bg-niebla disabled:text-bosque/40',
    suave: 'bg-niebla text-bosque hover:bg-[#cfe0d6] disabled:opacity-50',
    peligro: 'bg-[#8a2f2f] text-white hover:bg-[#712525] disabled:opacity-50',
    fantasma: 'text-bosque hover:bg-niebla disabled:opacity-50',
  }[variante]
  return (
    <Comp
      className={cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors disabled:cursor-not-allowed', v, className)}
      {...props}
    />
  )
}

export function Aviso({ tipo = 'info', children, className = '' }) {
  const t = {
    info: 'bg-niebla text-bosque ring-bosque/15',
    ok: 'bg-[#e3f1e6] text-[#1d5b33] ring-[#1d5b33]/20',
    alerta: 'bg-[#fbf1dc] text-[#6b4d12] ring-[#c9a66b]/50',
    error: 'bg-[#fbe6e4] text-[#7d2222] ring-[#7d2222]/20',
  }[tipo]
  return (
    <div role={tipo === 'error' ? 'alert' : 'status'} className={cx('rounded-xl px-4 py-3 text-sm ring-1', t, className)}>
      {children}
    </div>
  )
}

/** Muestra el rechazo del motor con su código. */
export function ErrorMotor({ error, onActualizar }) {
  if (!error) return null
  return (
    <Aviso tipo="error">
      <p className="font-bold">No se guardó.</p>
      <p>{error.mensaje}</p>
      <p className="mt-1 text-xs opacity-75">Condición: {error.codigo}</p>
      {error.codigo === 'CONFLICTO_REVISION' && onActualizar && (
        <button type="button" onClick={onActualizar} className="mt-2 font-bold underline">Ya revisé los datos nuevos, actualizar</button>
      )}
    </Aviso>
  )
}

export function Campo({ etiqueta, ayuda, children, id }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold text-bosque">{etiqueta}</label>
      {children}
      {ayuda && <p className="text-xs text-tinta/70">{ayuda}</p>}
    </div>
  )
}
export const claseInput = 'min-h-11 w-full rounded-xl border border-bosque/25 bg-white px-3 py-2 text-base text-tinta placeholder:text-tinta/45 focus:border-lago'

export function SinDatos({ valor, formato }) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return <span className="text-tinta/60">Sin datos</span>
  return <>{formato(valor)}</>
}

export function Titulo({ sobre, children, bajada }) {
  return (
    <header className="mb-5">
      {sobre && <p className="text-xs font-bold uppercase tracking-[0.18em] text-lago">{sobre}</p>}
      <h1 className="mt-1 text-3xl font-semibold leading-tight sm:text-4xl">{children}</h1>
      {bajada && <p className="mt-2 max-w-2xl text-tinta/80">{bajada}</p>}
    </header>
  )
}
