import { useState } from 'react'
import { pesos } from '../domain/dinero.js'
import { normalizar } from '../domain/busqueda.js'
import { fechaCorta, nochesEntre } from '../domain/fechas.js'
import { ESTADOS_SOLICITUD } from '../domain/motor.js'
import { useApp } from '../estado.jsx'
import { claseInput, cx, Titulo } from '../ui.jsx'
import { EstadoBadge } from './comunes.jsx'

export default function Solicitudes() {
  const { estado } = useApp()
  const { solicitudes, catalogo } = estado.entidades
  const [filtro, setFiltro] = useState('todas')
  const [q, setQ] = useState('')
  const nombre = (id) => catalogo.find((i) => i.id === id)?.nombre ?? id
  const lista = solicitudes
    .filter((s) => !s.archivada)
    .filter((s) => filtro === 'todas' || s.estado === filtro)
    .filter((s) => !q || normalizar(`${s.id} ${s.persona.nombre} ${nombre(s.unidadId)}`).includes(normalizar(q)))
    .slice()
    .reverse()
  const cuenta = (e) => solicitudes.filter((s) => !s.archivada && s.estado === e).length

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Titulo sobre="Seguimiento" bajada="Consultas guardadas desde la lista. Recibida pasa a En revisión o Anulada; En revisión, a Resuelta o Anulada.">Solicitudes</Titulo>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div role="group" aria-label="Filtrar por estado" className="sin-barra -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {['todas', ...ESTADOS_SOLICITUD].map((e) => (
            <button key={e} type="button" aria-pressed={filtro === e} onClick={() => setFiltro(e)}
              className={cx('min-h-10 shrink-0 rounded-full px-3 text-sm font-bold ring-1', filtro === e ? 'bg-bosque text-white ring-bosque' : 'bg-white text-bosque ring-bosque/20')}>
              {e === 'todas' ? 'Todas' : e} <span className="opacity-70">{e === 'todas' ? solicitudes.filter((s) => !s.archivada).length : cuenta(e)}</span>
            </button>
          ))}
        </div>
        <label className="sm:ml-auto sm:w-64">
          <span className="sr-only">Buscar solicitud</span>
          <input type="search" className={claseInput} placeholder="Buscar por persona o id" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <ul className="mt-5 grid gap-3">
        {lista.map((s) => (
          <li key={s.id}>
            <a href={`#/solicitudes/${s.id}`} className="block rounded-2xl bg-white p-4 ring-1 ring-bosque/10 hover:ring-bosque/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-tinta/60">{s.id}</span>
                <EstadoBadge estado={s.estado} />
              </div>
              <p className="mt-1 text-lg font-bold text-bosque">{s.persona.nombre}</p>
              <p className="text-sm text-tinta/80">
                {nombre(s.unidadId)} · {fechaCorta(s.entrada)} al {fechaCorta(s.salida)} ({nochesEntre(s.entrada, s.salida)} noches) · {s.huespedes} huésp.
              </p>
              <p className="mt-1 text-sm">Importe orientativo: <strong>{pesos(s.instantanea.importeOrientativo)}</strong>{s.reservaId && <> · Reserva <span className="font-mono">{s.reservaId}</span></>}</p>
            </a>
          </li>
        ))}
        {lista.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-tinta/70 ring-1 ring-bosque/10">No hay solicitudes con ese filtro.</li>}
      </ul>
    </div>
  )
}
