import { useState } from 'react'
import { TIPOS } from '../domain/catalogo.js'
import { consultarDisponibilidad } from '../domain/disponibilidad.js'
import { listaNoches, sumarDias, esFechaValida, fechaCorta } from '../domain/fechas.js'
import { useApp } from '../estado.jsx'
import { FOTOS } from '../fotos.js'
import { Aviso, Campo, claseInput, ESTILO_TIPO, Etiqueta, FotoItem, Icono, precioTexto } from '../ui.jsx'
import { BotonGuardar } from './TarjetaItem.jsx'

function ConsultaDisponibilidad({ unidad }) {
  const { estado, lista } = useApp()
  const [entrada, setEntrada] = useState(lista.llegada || '')
  const [salida, setSalida] = useState(lista.llegada ? sumarDias(lista.llegada, lista.noches) : '')
  const [huespedes, setHuespedes] = useState(2)
  const listo = esFechaValida(entrada) && esFechaValida(salida)
  const r = listo
    ? consultarDisponibilidad({ unidad, entrada, salida, huespedes, reservas: estado.entidades.reservas, temporada: estado.entidades.config.temporada })
    : null
  return (
    <section className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-bosque/10" aria-labelledby="disp">
      <h2 id="disp" className="text-xl font-semibold">Consultar disponibilidad</h2>
      <p className="mt-1 text-sm text-tinta/75">La salida no cuenta como noche: del 10 al 12 son las noches del 10 y del 11.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Campo etiqueta="Entrada" id="d-entrada"><input id="d-entrada" type="date" className={claseInput} value={entrada} onChange={(e) => setEntrada(e.target.value)} /></Campo>
        <Campo etiqueta="Salida" id="d-salida"><input id="d-salida" type="date" className={claseInput} value={salida} min={entrada || undefined} onChange={(e) => setSalida(e.target.value)} /></Campo>
        <Campo etiqueta="Huéspedes" id="d-huespedes">
          <select id="d-huespedes" className={claseInput} value={huespedes} onChange={(e) => setHuespedes(Number(e.target.value))}>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Campo>
      </div>
      <div className="mt-4" aria-live="polite">
        {!listo && <p className="text-sm text-tinta/70">Elegí entrada y salida.</p>}
        {r?.ok && (
          <Aviso tipo="ok">
            Disponible. Ocupa {r.noches.length} {r.noches.length === 1 ? 'noche' : 'noches'}: {r.noches.map(fechaCorta).join(', ')}.
          </Aviso>
        )}
        {r && !r.ok && (
          <Aviso tipo="error">
            <ul className="list-disc pl-4">{r.errores.map((e) => <li key={e.codigo + e.mensaje}>{e.mensaje}</li>)}</ul>
          </Aviso>
        )}
      </div>
      {listo && r?.noches.length > 0 && <p className="mt-2 text-xs text-tinta/60">Noches pedidas: {listaNoches(entrada, salida).length}. Es una consulta: no reserva el cupo.</p>}
    </section>
  )
}

export default function Ficha({ id }) {
  const { estado } = useApp()
  const item = estado.entidades.catalogo.find((i) => i.id === id && !i.archivado)
  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl">Esta ficha no está disponible</h1>
        <a href="#/catalogo" className="mt-4 inline-block font-bold text-lago underline">Volver al catálogo</a>
      </div>
    )
  }
  const foto = FOTOS[item.foto]
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <a href="#/catalogo" className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-lago">← Catálogo</a>
      <div className="mt-2 grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <figure>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-niebla">
            <FotoItem item={item} prioridad />
          </div>
          {foto && <figcaption className="mt-2 text-xs text-tinta/60">Foto ilustrativa: {foto.autor}, {foto.licencia}.</figcaption>}
        </figure>
        <div>
          <div className="flex flex-wrap gap-2">
            <Etiqueta className={ESTILO_TIPO[item.tipo]}>{TIPOS[item.tipo].etiqueta}</Etiqueta>
            {item.soloVerano && <Etiqueta className="bg-dorado text-bosque"><Icono nombre="sol" className="size-3.5" /> Solo en verano</Etiqueta>}
          </div>
          <h1 className="mt-2 text-4xl font-semibold leading-tight">{item.nombre}</h1>
          <p className="mt-2 text-2xl font-bold text-bosque">{precioTexto(item)}</p>
          {item.tipo === 'unidad' && <p className="text-sm text-tinta/70">Para 2 personas, desayuno incluido.</p>}
          {item.tipo === 'excursion' && item.precio > 0 && <p className="text-sm text-tinta/70">En el total se calcula por 2 personas.</p>}
          <p className="mt-4 leading-relaxed text-tinta/90">{item.descripcion}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {item.detalles.map((d) => (
              <li key={d} className="rounded-full bg-white px-3 py-1 text-sm text-bosque ring-1 ring-bosque/15">{d}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <BotonGuardar item={item} className="sm:flex-1" />
            <a href="#/lista" className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold text-bosque ring-1 ring-bosque/20 hover:bg-niebla">Ver mi lista</a>
          </div>
          {item.tipo === 'unidad' && <p className="mt-2 text-xs text-tinta/65">Se guarda una sola unidad: si elegís otra, reemplaza a esta.</p>}
        </div>
      </div>
      {item.tipo === 'unidad' && <ConsultaDisponibilidad unidad={item} />}
    </div>
  )
}
