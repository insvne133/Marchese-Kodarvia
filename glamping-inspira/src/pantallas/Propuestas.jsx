import { useState } from 'react'
import { pesos } from '../domain/dinero.js'
import { PERFILES, puede } from '../domain/motor.js'
import { useApp } from '../estado.jsx'
import { Boton, Campo, claseInput, cx, ErrorMotor, Titulo } from '../ui.jsx'
import { Actor, describirCambios, EstadoBadge, fechaHora } from './comunes.jsx'
import { useAccion } from './SolicitudDetalle.jsx'

function Decidir({ p }) {
  const { perfil } = useApp()
  const a = useAccion()
  const [motivo, setMotivo] = useState('')
  if (p.estado !== 'pendiente' || !puede(perfil, 'decidirPropuesta')) return null
  const propia = PERFILES[perfil].actor.id === p.creador
  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-bosque/10 pt-3">
      {propia && <p className="text-sm font-bold text-[#6b4d12]">La creaste vos: tiene que decidirla otra persona. (El motor también lo rechaza.)</p>}
      <label htmlFor={`m-${p.id}`} className="text-sm font-bold text-bosque">Motivo de la decisión <span className="font-normal text-tinta/65">(obligatorio para rechazar)</span></label>
      <textarea id={`m-${p.id}`} rows={2} className={claseInput} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => a.correr({ tipo: 'decidirPropuesta', entidad: 'propuesta', entidadId: p.id, datos: { decision: 'aprobar', motivo } }, `${p.id} aprobada: se creó un ajuste vinculado.`)}>Aprobar</Boton>
        <Boton variante="secundario" onClick={() => a.correr({ tipo: 'decidirPropuesta', entidad: 'propuesta', entidadId: p.id, datos: { decision: 'rechazar', motivo } }, `${p.id} rechazada.`)}>Rechazar</Boton>
      </div>
      <ErrorMotor error={a.error} onActualizar={a.actualizar} />
    </div>
  )
}

function ProponerTarifa() {
  const { estado, perfil } = useApp()
  const a = useAccion()
  const items = estado.entidades.catalogo.filter((i) => !i.archivado && i.precioTipo !== 'incluido')
  const [itemId, setItemId] = useState(items[0]?.id ?? '')
  const item = estado.entidades.catalogo.find((i) => i.id === itemId)
  const [precio, setPrecio] = useState(item?.precio ?? 0)
  const [archivar, setArchivar] = useState(false)
  const [motivo, setMotivo] = useState('')
  if (!puede(perfil, 'crearPropuesta')) return null
  return (
    <section className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
      <h2 className="text-xl font-semibold">Proponer cambio de catálogo</h2>
      <p className="mt-1 text-sm text-tinta/75">Tarifa nueva o archivar un ítem. Las reservas confirmadas conservan su precio congelado; archivar oculta el ítem sin borrar su historial.</p>
      <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault()
        const cambios = archivar ? { archivado: true } : { precio: Number(precio) }
        const r = a.correr({ tipo: 'crearPropuesta', entidad: 'propuesta', datos: { entidad: 'catalogo', registroId: itemId, cambios, motivo } }, 'Propuesta de catálogo registrada.')
        if (r.ok) setMotivo('')
      }}>
        <Campo etiqueta="Ítem" id="t-item">
          <select id="t-item" className={claseInput} value={itemId} onChange={(e) => { setItemId(e.target.value); setPrecio(estado.entidades.catalogo.find((i) => i.id === e.target.value)?.precio ?? 0) }}>
            {items.map((i) => <option key={i.id} value={i.id}>{i.nombre} ({pesos(i.precio)})</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Precio nuevo (ARS, entero)" id="t-precio">
          <input id="t-precio" type="number" min={0} step={1000} inputMode="numeric" className={claseInput} value={precio} disabled={archivar} onChange={(e) => setPrecio(e.target.value)} />
        </Campo>
        <label className="flex min-h-11 items-center gap-2 text-sm font-bold text-bosque sm:col-span-2">
          <input type="checkbox" className="size-5 accent-[#1F3B2D]" checked={archivar} onChange={(e) => setArchivar(e.target.checked)} /> En lugar de cambiar el precio, archivar este ítem
        </label>
        <div className="sm:col-span-2"><Campo etiqueta="Motivo" id="t-motivo"><textarea id="t-motivo" rows={2} className={claseInput} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></Campo></div>
        <div className="sm:col-span-2"><ErrorMotor error={a.error} onActualizar={a.actualizar} /></div>
        <Boton type="submit" variante="secundario" className="sm:col-span-2">Enviar propuesta</Boton>
      </form>
    </section>
  )
}

export default function Propuestas() {
  const { estado } = useApp()
  const [filtro, setFiltro] = useState('pendiente')
  const { propuestas, catalogo, solicitudes, reservas } = estado.entidades
  const nombreRegistro = (p) => {
    if (p.entidad === 'catalogo') return catalogo.find((i) => i.id === p.registroId)?.nombre
    if (p.entidad === 'solicitud') return `Solicitud de ${solicitudes.find((s) => s.id === p.registroId)?.persona.nombre}`
    const r = reservas.find((x) => x.id === p.registroId)
    return `Reserva ${r?.id}`
  }
  const enlace = (p) => {
    if (p.entidad === 'solicitud') return `#/solicitudes/${p.registroId}`
    if (p.entidad === 'reserva') return `#/solicitudes/${reservas.find((x) => x.id === p.registroId)?.solicitudId}`
    return `#/item/${p.registroId}`
  }
  const lista = propuestas.filter((p) => filtro === 'todas' || p.estado === filtro).slice().reverse()
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Titulo sobre="Correcciones" bajada="Operación propone; Revisor decide. Quien crea una propuesta no puede aprobarla, y una propuesta no mueve cupos ni precios hasta aprobarse.">Propuestas</Titulo>
      <div role="group" aria-label="Filtrar propuestas" className="sin-barra -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {['pendiente', 'aprobada', 'rechazada', 'todas'].map((e) => (
          <button key={e} type="button" aria-pressed={filtro === e} onClick={() => setFiltro(e)}
            className={cx('min-h-10 shrink-0 rounded-full px-3 text-sm font-bold capitalize ring-1', filtro === e ? 'bg-bosque text-white ring-bosque' : 'bg-white text-bosque ring-bosque/20')}>
            {e === 'todas' ? 'Todas' : `${e}s`} <span className="opacity-70">{e === 'todas' ? propuestas.length : propuestas.filter((p) => p.estado === e).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <ul className="flex flex-col gap-3">
          {lista.map((p) => (
            <li key={p.id} className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-tinta/60">{p.id} · desde versión {p.versionPartida}</span>
                <EstadoBadge estado={p.estado} />
              </div>
              <p className="mt-1 font-bold text-bosque"><a className="hover:underline" href={enlace(p)}>{nombreRegistro(p)}</a></p>
              <p className="text-sm">{describirCambios(p.cambios).replace(/Precio: (\d+)/, (_, n) => `Precio: ${pesos(Number(n))}`)}</p>
              <p className="mt-1 text-sm text-tinta/80">Motivo: {p.motivo}</p>
              <p className="mt-1 text-xs text-tinta/65">Creó <Actor id={p.creador} /> el {fechaHora(p.creadaEn)}{p.decisor && <> · decidió <Actor id={p.decisor} /> el {fechaHora(p.decididaEn)}</>}</p>
              {p.motivoDecision && <p className="text-xs text-tinta/65">Decisión: {p.motivoDecision}</p>}
              {p.ajusteId && <p className="text-xs text-tinta/65">Ajuste vinculado: <span className="font-mono">{p.ajusteId}</span></p>}
              <Decidir p={p} />
            </li>
          ))}
          {lista.length === 0 && <li className="rounded-3xl bg-white p-6 text-center text-tinta/70 ring-1 ring-bosque/10">No hay propuestas con ese filtro.</li>}
        </ul>
        <ProponerTarifa />
      </div>
    </div>
  )
}
