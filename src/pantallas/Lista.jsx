import { useRef, useState } from 'react'
import { pesos } from '../domain/dinero.js'
import { fechaLarga, sumarDias, esFechaValida } from '../domain/fechas.js'
import { calcularTotal, quitarDeLista, vaciarLista, validarConsulta } from '../domain/lista.js'
import { armarMensaje, enlaceWhatsApp } from '../domain/mensaje.js'
import { puede } from '../domain/motor.js'
import { useApp, useOperacion } from '../estado.jsx'
import { Aviso, Boton, Campo, claseInput, cx, ErrorMotor, FotoItem, Icono, Titulo } from '../ui.jsx'

function GuardarSolicitud({ lista, problemas }) {
  const { ejecutar, perfil, setAviso, marcarRevisado } = useApp()
  const op = useOperacion()
  const [nombre, setNombre] = useState('Pareja demo')
  const [error, setError] = useState(null)
  const [hecha, setHecha] = useState(null)
  if (!puede(perfil, 'crearSolicitud')) {
    return <p className="text-sm text-tinta/70">Guardar la consulta como solicitud de seguimiento es una acción del perfil Operación.</p>
  }
  const enviar = (e) => {
    e.preventDefault()
    const r = ejecutar({
      id: op.id, tipo: 'crearSolicitud', entidad: 'solicitud',
      datos: { persona: { nombre }, unidadId: lista.unidadId, itemIds: lista.itemIds, entrada: lista.llegada, salida: sumarDias(lista.llegada, lista.noches), huespedes: lista.huespedes },
    })
    if (!r.ok) return setError(r.error)
    setError(null)
    setHecha(r.resultado.solicitudId)
    op.exito()
    setAviso({ tipo: 'ok', texto: `Guardamos la solicitud ${r.resultado.solicitudId}.` })
  }
  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <Campo etiqueta="Nombre de la persona (dato sintético de demo)" id="sol-nombre">
        <input id="sol-nombre" className={claseInput} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} />
      </Campo>
      {!lista.unidadId && <p className="text-sm text-[#6b4d12]">Para guardar una solicitud elegí una unidad.</p>}
      <ErrorMotor error={error} onActualizar={() => { marcarRevisado(); setError(null) }} />
      {hecha && <Aviso tipo="ok">Solicitud <a className="font-bold underline" href={`#/solicitudes/${hecha}`}>{hecha}</a> guardada. Está Recibida.</Aviso>}
      <Boton type="submit" variante="secundario" disabled={!lista.unidadId || problemas.length > 0}>Guardar como solicitud</Boton>
    </form>
  )
}

export default function Lista() {
  const { estado, lista, setLista, setAviso } = useApp()
  const { catalogo, config } = estado.entidades
  const { lineas, total } = calcularTotal(lista, catalogo, config.personasExcursion)
  const problemas = validarConsulta(lista, catalogo, config.temporada)
  const vacia = !lista.unidadId && lista.itemIds.length === 0
  const texto = problemas.length ? '' : armarMensaje(lista, catalogo, config.personasExcursion)
  const [copiado, setCopiado] = useState(false)
  const areaRef = useRef(null)
  const porId = new Map(catalogo.map((i) => [i.id, i]))

  const cambiarNoches = (n) => setLista((l) => ({ ...l, noches: Math.max(1, Math.min(30, n || 1)) }))
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      areaRef.current?.select()
      document.execCommand?.('copy')
    }
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Titulo sobre="Tu consulta" bajada="Elegí la fecha y las noches. El total es estimado: unidad por noches más excursiones por 2 personas.">Mi lista</Titulo>

      {vacia ? (
        <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-bosque/10">
          <Icono nombre="corazon" className="mx-auto size-10 text-bosque/40" />
          <p className="mt-3 text-lg font-bold text-bosque">Tu lista está vacía</p>
          <p className="text-tinta/75">Guardá una unidad y lo que quieras hacer durante la estadía.</p>
          <a href="#/catalogo" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-bosque px-5 font-bold text-white">Ir al catálogo</a>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <section aria-labelledby="items" className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 id="items" className="text-xl font-semibold">Lo que guardaste</h2>
              <button type="button" className="min-h-10 px-2 text-sm font-bold text-[#7d2222] underline" onClick={() => { setLista(vaciarLista); setAviso({ tipo: 'info', texto: 'Vaciamos tu lista. El total volvió a cero.' }) }}>
                Vaciar lista
              </button>
            </div>
            {!lista.unidadId && <Aviso tipo="alerta" className="mt-3">Todavía no elegiste unidad. <a href="#/catalogo?tipo=unidad" className="font-bold underline">Ver unidades</a></Aviso>}
            <ul className="mt-3 divide-y divide-bosque/10">
              {lineas.map((l) => {
                const it = porId.get(l.id)
                return (
                  <li key={l.id} className="flex items-center gap-3 py-3">
                    <div className="size-14 shrink-0 overflow-hidden rounded-xl"><FotoItem item={it} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-bosque">{l.nombre}</p>
                      <p className="text-xs text-tinta/70">
                        {l.tipo === 'unidad' && `${pesos(l.unitario)} × ${l.cantidad} ${l.cantidad === 1 ? 'noche' : 'noches'}`}
                        {l.tipo === 'excursion' && (l.unitario ? `${pesos(l.unitario)} × ${l.cantidad} personas` : 'Sin cargo')}
                        {l.tipo === 'servicio' && 'Incluido'}
                        {it.soloVerano && ' · Solo en verano'}
                      </p>
                    </div>
                    <p className="shrink-0 text-right font-bold text-bosque">{l.subtotal ? pesos(l.subtotal) : l.tipo === 'servicio' ? 'Incluido' : '$0'}</p>
                    <button type="button" onClick={() => setLista((x) => quitarDeLista(x, l.id))} className="grid size-10 shrink-0 place-items-center rounded-full text-tinta/60 hover:bg-niebla" aria-label={`Sacar ${l.nombre} de la lista`}>
                      <Icono nombre="x" className="size-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mt-2 flex items-baseline justify-between border-t-2 border-bosque pt-3">
              <span className="font-bold text-bosque">Total estimado</span>
              <span className="font-titulo text-3xl font-semibold text-bosque" aria-live="polite">{pesos(total)}</span>
            </div>
          </section>

          <section aria-labelledby="estadia" className="flex flex-col gap-4">
            <div className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
              <h2 id="estadia" className="text-xl font-semibold">Tu estadía</h2>
              <div className="mt-3 grid gap-3">
                <Campo etiqueta="Fecha de llegada" id="llegada" ayuda={esFechaValida(lista.llegada) ? fechaLarga(lista.llegada) : `Temporada: ${config.temporada.apertura.split('-').reverse().join('/')} al ${config.temporada.cierre.split('-').reverse().join('/')}`}>
                  <input id="llegada" type="date" className={claseInput} value={lista.llegada} min={config.temporada.apertura} onChange={(e) => setLista((l) => ({ ...l, llegada: e.target.value }))} />
                </Campo>
                <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                  <Campo etiqueta="Noches" id="noches">
                    <div className="flex items-center gap-1">
                      <button type="button" className="grid size-11 shrink-0 place-items-center rounded-xl bg-niebla text-bosque" onClick={() => cambiarNoches(lista.noches - 1)} aria-label="Una noche menos"><Icono nombre="menos" /></button>
                      <input id="noches" type="number" inputMode="numeric" min={1} max={30} className={cx(claseInput, 'text-center')} value={lista.noches} onChange={(e) => cambiarNoches(Number(e.target.value))} />
                      <button type="button" className="grid size-11 shrink-0 place-items-center rounded-xl bg-niebla text-bosque" onClick={() => cambiarNoches(lista.noches + 1)} aria-label="Una noche más"><Icono nombre="mas" /></button>
                    </div>
                  </Campo>
                  <Campo etiqueta="Huéspedes" id="huespedes">
                    <select id="huespedes" className={claseInput} value={lista.huespedes} onChange={(e) => setLista((l) => ({ ...l, huespedes: Number(e.target.value) }))}>
                      {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </Campo>
                </div>
                {esFechaValida(lista.llegada) && <p className="text-sm text-tinta/75">Salida: {fechaLarga(sumarDias(lista.llegada, lista.noches))}</p>}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-4 ring-1 ring-bosque/10 sm:p-5">
              <h2 className="text-xl font-semibold">Mandar la consulta</h2>
              {problemas.length > 0 ? (
                <Aviso tipo="alerta" className="mt-3">
                  <p className="font-bold">Todavía no se puede armar:</p>
                  <ul className="mt-1 list-disc pl-4">{problemas.map((p) => <li key={p}>{p}</li>)}</ul>
                </Aviso>
              ) : (
                <p className="mt-1 text-sm text-tinta/75">Se abre WhatsApp con el texto listo y vos elegís a quién mandarlo. No enviamos nada automáticamente.</p>
              )}
              <div className="mt-3 flex flex-col gap-2">
                {problemas.length === 0 ? (
                  <Boton as="a" href={enlaceWhatsApp(texto)} target="_blank" rel="noopener noreferrer" variante="primario">
                    <Icono nombre="enviar" /> Compartir por WhatsApp
                  </Boton>
                ) : (
                  <Boton variante="primario" disabled><Icono nombre="enviar" /> Compartir por WhatsApp</Boton>
                )}
                <Boton variante="secundario" onClick={copiar} disabled={problemas.length > 0}>
                  <Icono nombre={copiado ? 'check' : 'copiar'} /> {copiado ? 'Texto copiado' : 'Copiar texto'}
                </Boton>
              </div>
              {texto && (
                <details className="mt-3">
                  <summary className="min-h-10 cursor-pointer py-2 text-sm font-bold text-lago">Ver el texto</summary>
                  <textarea ref={areaRef} readOnly value={texto} rows={10} className={cx(claseInput, 'mt-1 font-mono text-xs')} aria-label="Texto de la consulta" />
                </details>
              )}
            </div>

            <div className="rounded-3xl bg-niebla/60 p-4 ring-1 ring-bosque/10 sm:p-5">
              <h2 className="text-lg font-semibold">Seguimiento interno</h2>
              <p className="mb-3 text-sm text-tinta/75">Registra la consulta para el equipo. No es una reserva.</p>
              <GuardarSolicitud lista={lista} problemas={problemas} />
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
