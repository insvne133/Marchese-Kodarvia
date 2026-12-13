import { useState } from 'react'
import { pesos } from '../domain/dinero.js'
import { fechaCorta, fechaLarga, nochesEntre } from '../domain/fechas.js'
import { esFinal, puede, TRANSICIONES } from '../domain/motor.js'
import { useApp, useOperacion } from '../estado.jsx'
import { Aviso, Boton, Campo, claseInput, ErrorMotor } from '../ui.jsx'
import { Actor, describirCambios, EstadoBadge, fechaHora } from './comunes.jsx'

/** Acción con id estable y error visible. Si falla el guardado, el borrador y el id se conservan. */
export function useAccion() {
  const { ejecutar, setAviso, marcarRevisado } = useApp()
  const op = useOperacion()
  const [error, setError] = useState(null)
  const correr = (parcial, exito) => {
    const r = ejecutar({ id: op.id, ...parcial })
    if (!r.ok) {
      setError(r.error)
      return r
    }
    setError(null)
    op.exito()
    if (exito) setAviso({ tipo: 'ok', texto: exito })
    return r
  }
  return { correr, error, limpiar: () => setError(null), actualizar: () => { marcarRevisado(); setError(null) } }
}

function Tarjeta({ titulo, children, className = '' }) {
  return (
    <section className={`rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5 ${className}`}>
      <h2 className="text-xl font-semibold">{titulo}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function AccionesRevision({ sol }) {
  const { perfil } = useApp()
  const a = useAccion()
  const [motivo, setMotivo] = useState('')
  const [anulando, setAnulando] = useState(false)
  const posibles = TRANSICIONES[sol.estado]
  if (esFinal(sol.estado)) return <p className="text-sm text-tinta/75">Estado final: la solicitud ya no se edita ni vuelve a consumir cupos.</p>
  if (!puede(perfil, 'tomarEnRevision')) {
    return <p className="text-sm text-tinta/75">Las decisiones de revisión son del perfil Revisor. {perfil === 'operacion' && 'Desde Operación podés proponer un cambio.'}</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {posibles.includes('En revisión') && (
          <Boton onClick={() => a.correr({ tipo: 'tomarEnRevision', entidad: 'solicitud', entidadId: sol.id }, `${sol.id} está En revisión.`)}>Tomar en revisión</Boton>
        )}
        {posibles.includes('Resuelta') && (
          <Boton onClick={() => a.correr({ tipo: 'resolverSolicitud', entidad: 'solicitud', entidadId: sol.id }, `${sol.id} resuelta: se creó la reserva.`)}>Resolver y confirmar reserva</Boton>
        )}
        {posibles.includes('Anulada') && !anulando && <Boton variante="secundario" onClick={() => setAnulando(true)}>Anular…</Boton>}
      </div>
      {posibles.includes('Resuelta') && <p className="text-xs text-tinta/70">Confirmar vuelve a revisar fechas, temporada, huéspedes y cupos con los datos de ahora, y congela el precio vigente.</p>}
      {anulando && (
        <form
          className="flex flex-col gap-2 rounded-2xl bg-arena p-3"
          onSubmit={(e) => {
            e.preventDefault()
            const r = a.correr({ tipo: 'anularSolicitud', entidad: 'solicitud', entidadId: sol.id, datos: { motivo } }, `${sol.id} anulada.`)
            if (r.ok) setAnulando(false)
          }}
        >
          <Campo etiqueta="Motivo de la anulación" id="motivo-anular" ayuda="Obligatorio. Queda en el historial.">
            <textarea id="motivo-anular" rows={2} className={claseInput} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </Campo>
          <div className="flex gap-2">
            <Boton type="submit" variante="peligro">Confirmar anulación</Boton>
            <Boton type="button" variante="fantasma" onClick={() => setAnulando(false)}>Cancelar</Boton>
          </div>
        </form>
      )}
      <ErrorMotor error={a.error} onActualizar={a.actualizar} />
    </div>
  )
}

function ProponerCambio({ sol }) {
  const { perfil } = useApp()
  const a = useAccion()
  const [entrada, setEntrada] = useState(sol.entrada)
  const [salida, setSalida] = useState(sol.salida)
  const [huespedes, setHuespedes] = useState(sol.huespedes)
  const [motivo, setMotivo] = useState('')
  if (!puede(perfil, 'crearPropuesta') || esFinal(sol.estado)) return null
  const cambios = {}
  if (entrada !== sol.entrada) cambios.entrada = entrada
  if (salida !== sol.salida) cambios.salida = salida
  if (huespedes !== sol.huespedes) cambios.huespedes = huespedes
  return (
    <Tarjeta titulo="Proponer un cambio">
      <p className="text-sm text-tinta/75">La propuesta no cambia nada hasta que otra persona con perfil Revisor la apruebe.</p>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          const r = a.correr({ tipo: 'crearPropuesta', entidad: 'propuesta', datos: { entidad: 'solicitud', registroId: sol.id, cambios, motivo } }, 'Propuesta registrada. Queda pendiente de revisión.')
          if (r.ok) setMotivo('')
        }}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Campo etiqueta="Entrada" id="p-entrada"><input id="p-entrada" type="date" className={claseInput} value={entrada} onChange={(e) => setEntrada(e.target.value)} /></Campo>
          <Campo etiqueta="Salida" id="p-salida"><input id="p-salida" type="date" className={claseInput} value={salida} onChange={(e) => setSalida(e.target.value)} /></Campo>
          <Campo etiqueta="Huéspedes" id="p-huesp">
            <select id="p-huesp" className={claseInput} value={huespedes} onChange={(e) => setHuespedes(Number(e.target.value))}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select>
          </Campo>
        </div>
        <Campo etiqueta="Motivo" id="p-motivo"><textarea id="p-motivo" rows={2} className={claseInput} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></Campo>
        <ErrorMotor error={a.error} onActualizar={a.actualizar} />
        <Boton type="submit" variante="secundario">Enviar propuesta</Boton>
      </form>
    </Tarjeta>
  )
}

function Reserva({ res }) {
  const { perfil } = useApp()
  const a = useAccion()
  const [motivo, setMotivo] = useState('')
  const [liberando, setLiberando] = useState(false)
  return (
    <Tarjeta titulo={`Reserva ${res.id}`}>
      <div className="flex flex-wrap items-center gap-2"><EstadoBadge estado={res.estado} /> <span className="text-sm text-tinta/70">Confirmada {fechaHora(res.confirmadaEn)} · versión {res.version}</span></div>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">Precio congelado al confirmar</caption>
        <tbody>
          {res.precioCongelado.lineas.map((l) => (
            <tr key={l.id} className="border-b border-bosque/10">
              <td className="py-1.5">{l.nombre}</td>
              <td className="whitespace-nowrap px-2 py-1.5 text-right text-xs text-tinta/70">{l.unidadCantidad === 'incluido' ? 'Incluido' : `${pesos(l.unitario)} × ${l.cantidad}`}</td>
              <td className="py-1.5 text-right font-bold">{pesos(l.subtotal)}</td>
            </tr>
          ))}
          <tr><td className="pt-2 font-bold" colSpan={2}>Total congelado</td><td className="pt-2 text-right font-bold">{pesos(res.precioCongelado.total)}</td></tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-tinta/65">Precio congelado al confirmar: los cambios de tarifa posteriores no lo modifican.</p>
      {res.estado === 'reservada' && (
        <div className="mt-3 flex flex-wrap gap-2">
          {puede(perfil, 'registrarEstadia') && (
            <Boton variante="suave" onClick={() => a.correr({ tipo: 'registrarEstadia', entidad: 'reserva', entidadId: res.id }, 'Estadía registrada: el cupo pasó a consumido.')}>Registrar estadía cumplida</Boton>
          )}
          {puede(perfil, 'crearPropuesta') && !liberando && <Boton variante="secundario" onClick={() => setLiberando(true)}>Proponer liberar el cupo…</Boton>}
        </div>
      )}
      {liberando && (
        <form className="mt-3 flex flex-col gap-2 rounded-2xl bg-arena p-3" onSubmit={(e) => {
          e.preventDefault()
          const r = a.correr({ tipo: 'crearPropuesta', entidad: 'propuesta', datos: { entidad: 'reserva', registroId: res.id, cambios: { liberar: true }, motivo } }, 'Propuesta de ajuste registrada. El cupo sigue reservado hasta que se apruebe.')
          if (r.ok) setLiberando(false)
        }}>
          <Campo etiqueta="Motivo del ajuste" id="m-lib"><textarea id="m-lib" rows={2} className={claseInput} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></Campo>
          <div className="flex gap-2"><Boton type="submit">Enviar propuesta</Boton><Boton type="button" variante="fantasma" onClick={() => setLiberando(false)}>Cancelar</Boton></div>
        </form>
      )}
      <div className="mt-2"><ErrorMotor error={a.error} onActualizar={a.actualizar} /></div>
    </Tarjeta>
  )
}

function Notas({ sol }) {
  const { perfil } = useApp()
  const a = useAccion()
  const [texto, setTexto] = useState('')
  return (
    <Tarjeta titulo="Notas internas">
      {sol.notas.length === 0 && <p className="text-sm text-tinta/70">Sin notas.</p>}
      <ul className="flex flex-col gap-2">
        {sol.notas.map((n) => (
          <li key={n.id} className="rounded-2xl bg-arena p-3 text-sm">
            <p>{n.texto}</p>
            <p className="mt-1 text-xs text-tinta/60"><Actor id={n.autor} /> · {fechaHora(n.instante)}</p>
          </li>
        ))}
      </ul>
      {puede(perfil, 'agregarNota') && !esFinal(sol.estado) && (
        <form className="mt-3 flex flex-col gap-2" onSubmit={(e) => {
          e.preventDefault()
          const r = a.correr({ tipo: 'agregarNota', entidad: 'solicitud', entidadId: sol.id, datos: { texto } }, 'Nota agregada.')
          if (r.ok) setTexto('')
        }}>
          <label htmlFor="nota" className="sr-only">Nueva nota interna</label>
          <textarea id="nota" rows={2} className={claseInput} placeholder="Nota interna (dato sintético)" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={500} />
          <ErrorMotor error={a.error} onActualizar={a.actualizar} />
          <Boton type="submit" variante="suave">Agregar nota</Boton>
        </form>
      )}
    </Tarjeta>
  )
}

export default function SolicitudDetalle({ id }) {
  const { estado } = useApp()
  const { solicitudes, reservas, catalogo, propuestas, ajustes } = estado.entidades
  const sol = solicitudes.find((s) => s.id === id)
  if (!sol) return <div className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-3xl">No existe la solicitud {id}</h1><a className="mt-3 inline-block font-bold text-lago underline" href="#/solicitudes">Volver</a></div>
  const res = reservas.find((r) => r.id === sol.reservaId)
  const actual = new Map(catalogo.map((i) => [i.id, i]))
  const props = propuestas.filter((p) => p.registroId === sol.id || (res && p.registroId === res.id))
  const ids = new Set([sol.id, res?.id, ...props.map((p) => p.id)].filter(Boolean))
  const comandos = new Map(estado.comandos.map((c) => [c.id, c]))
  const historial = estado.eventos.filter((e) => ids.has(e.entidadId))
  const ajustesSol = ajustes.filter((x) => ids.has(x.registroId))

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <a href="#/solicitudes" className="inline-flex min-h-10 items-center text-sm font-bold text-lago">← Solicitudes</a>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{sol.persona.nombre}</h1>
        <EstadoBadge estado={sol.estado} className="text-sm" />
      </div>
      <p className="font-mono text-xs text-tinta/60">{sol.id} · versión {sol.version} · creada {fechaHora(sol.creadaEn)}</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <Tarjeta titulo="Datos">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-tinta/70">Unidad</dt><dd className="font-bold">{actual.get(sol.unidadId)?.nombre}</dd>
              <dt className="text-tinta/70">Entrada</dt><dd>{fechaLarga(sol.entrada)}</dd>
              <dt className="text-tinta/70">Salida</dt><dd>{fechaLarga(sol.salida)}</dd>
              <dt className="text-tinta/70">Noches</dt><dd>{nochesEntre(sol.entrada, sol.salida)}</dd>
              <dt className="text-tinta/70">Huéspedes</dt><dd>{sol.huespedes}</dd>
              <dt className="text-tinta/70">Importe orientativo</dt><dd className="font-bold">{pesos(sol.instantanea.importeOrientativo)}</dd>
            </dl>
          </Tarjeta>
          <Tarjeta titulo="Instantánea del catálogo">
            <p className="mb-2 text-xs text-tinta/65">Así estaban los ítems cuando se guardó la consulta.</p>
            <ul className="divide-y divide-bosque/10 text-sm">
              {sol.instantanea.items.map((i) => {
                const hoy = actual.get(i.id)
                return (
                  <li key={i.id} className="flex justify-between gap-2 py-1.5">
                    <span>{i.nombre}</span>
                    <span className="text-right">
                      {i.precioTipo === 'incluido' ? 'Incluido' : pesos(i.precio)}
                      {hoy && hoy.precio !== i.precio && <span className="block text-xs text-[#6b4d12]">Hoy: {pesos(hoy.precio)}</span>}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Tarjeta>
          {res && <Reserva res={res} />}
        </div>
        <div className="flex flex-col gap-5">
          <Tarjeta titulo="Acciones de revisión"><AccionesRevision sol={sol} /></Tarjeta>
          <ProponerCambio sol={sol} />
          {props.length > 0 && (
            <Tarjeta titulo="Propuestas vinculadas">
              <ul className="flex flex-col gap-2 text-sm">
                {props.map((p) => (
                  <li key={p.id} className="rounded-2xl bg-arena p-3">
                    <div className="flex items-center justify-between"><span className="font-mono text-xs">{p.id}</span><EstadoBadge estado={p.estado} /></div>
                    <p className="mt-1">{describirCambios(p.cambios)}</p>
                    <p className="text-xs text-tinta/65">Creó <Actor id={p.creador} />{p.decisor && <> · decidió <Actor id={p.decisor} /></>}</p>
                  </li>
                ))}
              </ul>
              <a href="#/propuestas" className="mt-2 inline-block text-sm font-bold text-lago underline">Ir a propuestas</a>
            </Tarjeta>
          )}
          <Notas sol={sol} />
        </div>
      </div>

      <Tarjeta titulo="Historial" className="mt-5">
        {ajustesSol.length > 0 && (
          <Aviso tipo="info" className="mb-3">
            Ajustes vinculados: {ajustesSol.map((x) => `${x.id} (propuesta ${x.propuestaId}: ${JSON.stringify(x.antes)} → ${JSON.stringify(x.despues)})`).join(' · ')}
          </Aviso>
        )}
        <ol className="relative flex flex-col gap-3 border-l-2 border-niebla pl-4">
          {historial.map((e) => {
            const c = comandos.get(e.comandoId)
            return (
              <li key={e.id} className="text-sm">
                <p className="font-bold text-bosque">
                  {e.estadoAnterior && e.tipo !== 'ajuste_aplicado' && e.estadoAnterior !== e.estadoNuevo ? `${e.estadoAnterior} → ${e.estadoNuevo}` : e.efecto}
                </p>
                {e.estadoAnterior !== e.estadoNuevo && e.tipo !== 'ajuste_aplicado' && e.estadoAnterior && <p>{e.efecto}</p>}
                {e.motivo && <p>Motivo: {e.motivo}</p>}
                <p className="text-xs text-tinta/60">{fechaHora(e.instante)} · {c ? <Actor id={c.actor.id} /> : 'sin actor'} · rev. {e.revision} · <span className="font-mono">{e.id}</span></p>
              </li>
            )
          })}
          {historial.length === 0 && <li className="text-sm text-tinta/70">Sin eventos registrados (dato migrado sin historial).</li>}
        </ol>
      </Tarjeta>
    </div>
  )
}
