import { useMemo, useState } from 'react'
import { disponibleEn, filtrarCatalogo } from '../domain/busqueda.js'
import { TIPOS } from '../domain/catalogo.js'
import { enTemporada, esFechaValida } from '../domain/fechas.js'
import { useApp } from '../estado.jsx'
import { claseInput, cx, Etiqueta, Icono, Titulo } from '../ui.jsx'
import { TarjetaItem } from './TarjetaItem.jsx'

const FILTROS = [['todos', 'Todo'], ['unidad', 'Unidades'], ['servicio', 'Servicios'], ['excursion', 'Excursiones']]

export default function Catalogo() {
  const { estado, lista, setLista } = useApp()
  const { catalogo, config } = estado.entidades
  const inicialTipo = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tipo')
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState(TIPOS[inicialTipo] ? inicialTipo : 'todos')
  const [soloDisponibles, setSoloDisponibles] = useState(false)
  const llegada = lista.llegada

  const resultados = useMemo(
    () => filtrarCatalogo(catalogo, { texto, tipo, soloDisponibles, llegada, temporada: config.temporada }),
    [catalogo, texto, tipo, soloDisponibles, llegada, config.temporada],
  )
  const ocultosPorFecha = soloDisponibles ? filtrarCatalogo(catalogo, { texto, tipo, temporada: config.temporada }).length - resultados.length : 0
  const grupos = Object.keys(TIPOS).map((t) => [t, resultados.filter((i) => i.tipo === t)]).filter(([, l]) => l.length)
  const fechaFuera = soloDisponibles && esFechaValida(llegada) && !enTemporada(llegada, config.temporada)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Titulo sobre="Guía de bolsillo" bajada="Unidades, servicios del predio y excursiones cercanas. Buscá por nombre o por lo que dice la ficha.">
        Catálogo
      </Titulo>

      <div className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
        <div className="relative">
          <Icono nombre="lupa" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-bosque/60" />
          <label htmlFor="buscar" className="sr-only">Buscar en el catálogo</label>
          <input
            id="buscar"
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Probá «burbuja», «jacuzzi» o «verano»"
            className={cx(claseInput, 'pl-10')}
            autoComplete="off"
          />
        </div>
        <div role="group" aria-label="Filtrar por tipo" className="sin-barra -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {FILTROS.map(([v, t]) => (
            <button
              key={v}
              type="button"
              aria-pressed={tipo === v}
              onClick={() => setTipo(v)}
              className={cx(
                'min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1',
                tipo === v ? 'bg-bosque text-white ring-bosque' : 'bg-arena text-bosque ring-bosque/20 hover:bg-niebla',
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-3 border-t border-bosque/10 pt-3 sm:flex-row sm:items-end">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold text-bosque">
            <input type="checkbox" checked={soloDisponibles} onChange={(e) => setSoloDisponibles(e.target.checked)} className="size-5 accent-[#1F3B2D]" />
            Solo lo disponible en mi llegada
          </label>
          <div className="flex flex-col gap-1 sm:ml-auto sm:w-56">
            <label htmlFor="llegada-cat" className="text-xs font-bold text-bosque">Fecha de llegada</label>
            <input
              id="llegada-cat"
              type="date"
              value={llegada}
              min={config.temporada.apertura}
              onChange={(e) => setLista((l) => ({ ...l, llegada: e.target.value }))}
              className={claseInput}
            />
          </div>
        </div>
        {soloDisponibles && !esFechaValida(llegada) && <p className="mt-2 text-sm text-[#6b4d12]">Elegí tu fecha de llegada para filtrar por disponibilidad.</p>}
        {fechaFuera && <p className="mt-2 text-sm font-bold text-[#7d2222]" role="status">Esa fecha está fuera de temporada: no hay nada disponible.</p>}
      </div>

      <p className="mt-5 text-sm text-tinta/75" role="status" aria-live="polite">
        {resultados.length === 0 ? 'No encontramos nada con esa búsqueda.' : `${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'}`}
        {ocultosPorFecha > 0 && esFechaValida(llegada) && ` · ${ocultosPorFecha} oculto${ocultosPorFecha > 1 ? 's' : ''} por tu fecha`}
      </p>

      {grupos.map(([t, items]) => (
        <section key={t} className="mt-6" aria-labelledby={`grupo-${t}`}>
          <h2 id={`grupo-${t}`} className="flex items-center gap-2 text-2xl font-semibold">
            {TIPOS[t].plural}
            <Etiqueta className="bg-white text-tinta/70 ring-1 ring-bosque/10">{items.length}</Etiqueta>
          </h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <li key={it.id}>
                <TarjetaItem item={it} noDisponible={esFechaValida(llegada) && !disponibleEn(it, llegada, config.temporada)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {resultados.length === 0 && (
        <button type="button" className="mt-4 font-bold text-lago underline" onClick={() => { setTexto(''); setTipo('todos'); setSoloDisponibles(false) }}>
          Limpiar búsqueda y filtros
        </button>
      )}
    </div>
  )
}
