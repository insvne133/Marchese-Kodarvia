import { useState } from 'react'
import { conciliar, exportarCSV, indicadores } from '../domain/conciliacion.js'
import { pesos } from '../domain/dinero.js'
import { leerCopia } from '../domain/esquema.js'
import { LISTA_VACIA } from '../domain/lista.js'
import { useApp } from '../estado.jsx'
import { Aviso, Boton, claseInput, cx, SinDatos, Titulo } from '../ui.jsx'
import { Actor, fechaHora } from './comunes.jsx'

const descargar = (nombre, contenido, tipo) => {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }))
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const pct = (v) => `${(v * 100).toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`
const num = (v) => v.toLocaleString('es-AR', { maximumFractionDigits: 1 })
const fmtValor = (concepto, v) => (v === null ? '—' : concepto.startsWith('Importe') ? pesos(v) : v)

function Copias() {
  const { estado, restaurar, reiniciarConSemilla, setLista, simularFallo, falloSimulado, simularCambioExterno, setAviso } = useApp()
  const [reiniciar, setReiniciar] = useState(false)
  const [texto, setTexto] = useState('')
  const [revision, setRevision] = useState(null)
  const [resultado, setResultado] = useState(null)
  const revisar = (t) => {
    setTexto(t)
    setResultado(null)
    setRevision(t.trim() ? leerCopia(t) : null)
  }
  const v1 = () => JSON.stringify({ schemaVersion: 1, entidades: estado.entidades }, null, 1)
  return (
    <section className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
      <h2 className="text-xl font-semibold">Copias y recuperación</h2>
      <p className="mt-1 text-sm text-tinta/75">Datos sintéticos de este navegador, en la clave <code className="rounded bg-arena px-1">glamping-inspira:estado</code>. Restaurar solo toca esa clave.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Boton variante="suave" onClick={() => descargar(`glamping-inspira-v2-rev${estado.revision}.json`, JSON.stringify(estado, null, 1), 'application/json')}>Descargar copia (v2)</Boton>
        <Boton variante="fantasma" onClick={() => descargar('glamping-inspira-v1-prueba.json', v1(), 'application/json')}>Descargar copia v1 de prueba</Boton>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <label htmlFor="copia" className="text-sm font-bold text-bosque">Restaurar desde una copia</label>
        <input type="file" accept="application/json,.json" className="text-sm" aria-label="Elegir archivo de copia"
          onChange={async (e) => { const f = e.target.files?.[0]; if (f) revisar(await f.text()) }} />
        <textarea id="copia" rows={4} className={cx(claseInput, 'font-mono text-xs')} placeholder="…o pegá el JSON acá" value={texto} onChange={(e) => revisar(e.target.value)} />
        {revision && !revision.ok && <Aviso tipo="error">Copia rechazada completa ({revision.error.codigo}): {revision.error.mensaje} No se restauró nada.</Aviso>}
        {revision?.ok && (
          <Aviso tipo="alerta">
            <p>Copia válida{revision.migrada ? ' en formato v1: se migrará a v2 (revisión 1, sin eventos ni comandos, mismos ids y cantidades)' : ''}.</p>
            <p>{revision.estado.entidades.solicitudes.length} solicitudes, {revision.estado.entidades.reservas.length} reservas, {revision.estado.entidades.propuestas.length} propuestas, revisión {revision.estado.revision}.</p>
            <p className="font-bold">Reemplaza todo el estado actual de esta app.</p>
            <Boton variante="peligro" className="mt-2" onClick={() => { const r = restaurar(texto); setResultado(r); if (r.ok) { setRevision(null); setTexto(''); setAviso({ tipo: 'ok', texto: 'Copia restaurada.' }) } }}>
              Sí, restaurar esta copia
            </Boton>
          </Aviso>
        )}
        {resultado && !resultado.ok && <Aviso tipo="error">{resultado.error.mensaje}</Aviso>}
      </div>
      <div className="mt-5 border-t border-bosque/10 pt-4">
        <h3 className="font-titulo text-lg text-bosque">Volver a los datos de ejemplo</h3>
        {!reiniciar ? (
          <Boton variante="fantasma" className="mt-2" onClick={() => setReiniciar(true)}>Reiniciar datos de ejemplo…</Boton>
        ) : (
          <Aviso tipo="alerta" className="mt-2">
            <p>Borra las solicitudes, reservas y cambios de este navegador y vacía la lista de interés. Solo toca las claves de esta app.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Boton variante="peligro" onClick={() => {
                const r = reiniciarConSemilla()
                setReiniciar(false)
                if (!r.ok) return setAviso({ tipo: 'error', texto: r.error.mensaje })
                setLista(() => LISTA_VACIA)
                setAviso({ tipo: 'ok', texto: 'Listo: volviste a los datos de ejemplo.' })
              }}>Sí, reiniciar</Boton>
              <Boton variante="fantasma" onClick={() => setReiniciar(false)}>Cancelar</Boton>
            </div>
          </Aviso>
        )}
      </div>
      <div className="mt-5 border-t border-bosque/10 pt-4">
        <h3 className="font-titulo text-lg text-bosque">Probar fallos (demo)</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          <Boton variante="secundario" onClick={simularFallo} disabled={falloSimulado}>{falloSimulado ? 'El próximo guardado va a fallar' : 'Hacer fallar el próximo guardado'}</Boton>
          <Boton variante="secundario" onClick={() => { const r = simularCambioExterno(); if (!r.ok) setAviso({ tipo: 'error', texto: r.error.mensaje }) }}>Simular cambio desde otra pestaña</Boton>
        </div>
        <p className="mt-2 text-xs text-tinta/65">Después de simular, probá cualquier acción: verás el rechazo, el borrador intacto y podrás reintentar con la misma operación. localStorage no garantiza exclusión entre computadoras.</p>
      </div>
    </section>
  )
}

export default function Panel() {
  const { estado } = useApp()
  const [unidadId, setUnidadId] = useState('todas')
  const filtro = { unidadId }
  const { catalogo, config } = estado.entidades
  const c = conciliar(estado, filtro)
  const ind = indicadores(estado.entidades, filtro, config.temporada)
  const csv = exportarCSV(estado.entidades, filtro)
  const comandos = estado.comandos.slice().reverse()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Titulo sobre="Auditoría" bajada="Los totales se reconstruyen desde los eventos y se comparan con la ficha y la exportación. Si algo no coincide, se muestra la diferencia.">Conciliación e historial</Titulo>
      <label className="flex max-w-xs flex-col gap-1 text-sm font-bold text-bosque">
        Unidad
        <select className={claseInput} value={unidadId} onChange={(e) => setUnidadId(e.target.value)}>
          <option value="todas">Todas</option>
          {catalogo.filter((i) => i.tipo === 'unidad').map((u) => <option key={u.id} value={u.id}>{u.nombre}{u.archivado ? ' (archivada)' : ''}</option>)}
        </select>
      </label>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ['Tasa de resolución', <SinDatos key="a" valor={ind.tasaResolucion} formato={pct} />, `${ind.base.cerradas} solicitudes cerradas`],
          ['Promedio de noches por reserva', <SinDatos key="b" valor={ind.promedioNoches} formato={num} />, `${ind.base.activas} reservas activas`],
          ['Ocupación de temporada', <SinDatos key="c" valor={ind.ocupacionTemporada} formato={pct} />, `sobre ${ind.base.capacidad} noches-unidad`],
        ].map(([t, v, b]) => (
          <div key={t} className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10">
            <p className="text-sm text-tinta/70">{t}</p>
            <p className="font-titulo text-3xl font-semibold text-bosque">{v}</p>
            <p className="text-xs text-tinta/60">{b}</p>
          </div>
        ))}
      </div>

      <section className="mt-5 rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Conciliación</h2>
          <Aviso tipo={c.todoCoincide ? 'ok' : 'error'} className="py-1.5">{c.todoCoincide ? 'Todo coincide' : 'Hay diferencias: revisá las filas marcadas'}</Aviso>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-left text-tinta/70"><th className="py-2">Concepto</th><th>Desde eventos</th><th>Ficha</th><th>Exportación</th><th>Diferencia</th></tr></thead>
            <tbody>
              {c.filas.map((f) => (
                <tr key={f.concepto} className={cx('border-t border-bosque/10', !f.coincide && 'bg-[#fbe6e4]')}>
                  <td className="py-2 font-bold text-bosque">{f.concepto}</td>
                  <td>{fmtValor(f.concepto, f.eventos)}</td>
                  <td>{fmtValor(f.concepto, f.ficha)}</td>
                  <td>{f.exportacion === null ? 'No aplica' : fmtValor(f.concepto, f.exportacion)}</td>
                  <td>{f.coincide ? 'Coincide' : fmtValor(f.concepto, f.diferencia)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Boton variante="suave" onClick={() => descargar(`reservas-${unidadId}.csv`, csv, 'text/csv;charset=utf-8')}>Exportar reservas (CSV)</Boton>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
          <h2 className="text-xl font-semibold">Comandos ({estado.comandos.length})</h2>
          <p className="text-xs text-tinta/65">Revisión vigente: {estado.revision}</p>
          <ul className="mt-3 max-h-96 divide-y divide-bosque/10 overflow-y-auto text-sm">
            {comandos.map((cm) => (
              <li key={cm.id} className="py-2">
                <p className="flex flex-wrap justify-between gap-2"><span className="font-bold text-bosque">{cm.tipo}</span><span className={cm.estado === 'rechazado' ? 'font-bold text-[#7d2222]' : 'text-tinta/70'}>{cm.estado === 'rechazado' ? 'Rechazado' : `rev. ${cm.revisionEsperada} → ${cm.revisionResultante}`}</span></p>
                <p className="text-xs text-tinta/65"><span className="font-mono">{cm.id.slice(0, 18)}</span> · <Actor id={cm.actor.id} /> · {fechaHora(cm.instante)}{cm.entidadId ? ` · ${cm.entidadId}` : ''}</p>
                {cm.error && <p className="text-xs text-[#7d2222]">{cm.error.mensaje} (sin evento de dominio)</p>}
              </li>
            ))}
          </ul>
        </section>
        <Copias />
      </div>
    </div>
  )
}
