import { pesos } from '../domain/dinero.js'
import { useApp } from '../estado.jsx'
import { urlFoto } from '../fotos.js'
import { Etiqueta, FotoItem, Icono } from '../ui.jsx'

const PREGUNTAS = [
  ['¿El jacuzzi está incluido?', 'Sí. Es exterior y compartido entre las unidades, y se usa de 18:00 a 23:00 sin costo extra.'],
  ['¿Cuál tiene más vista?', 'La Pirámide de vidrio: frente vidriado al lago y la cordillera al fondo. La Burbuja te deja ver el cielo desde la cama.'],
  ['¿Qué excursiones hay en noviembre?', 'El puente del Correntoso, el Camino de los Siete Lagos y el trekking a la cascada. Arrayanes y Cerro Bayo son solo en verano, de diciembre a febrero.'],
  ['¿Cuándo abren?', 'Del 1 de noviembre al domingo de Semana Santa. Si elegís una fecha fuera de temporada, te avisamos antes de armar la consulta.'],
  ['¿Para cuántas personas son las unidades?', 'Las tres son para dos personas, con desayuno gourmet incluido.'],
]

const PASOS = [
  ['lupa', 'Buscá', 'Escribí «burbuja», «jacuzzi» o «verano». Filtrá por tipo o por tu fecha de llegada.'],
  ['corazon', 'Guardá', 'Una unidad y todos los servicios y excursiones que quieras. El total se arma solo.'],
  ['enviar', 'Mandá', 'Con un toque se abre WhatsApp con tu consulta lista. También podés copiar el texto.'],
]

export default function Portada() {
  const { estado } = useApp()
  const cat = estado.entidades.catalogo.filter((i) => !i.archivado)
  const unidades = cat.filter((i) => i.tipo === 'unidad')
  const servicios = cat.filter((i) => i.tipo === 'servicio')
  const excursiones = cat.filter((i) => i.tipo === 'excursion')
  const { temporada } = estado.entidades.config

  return (
    <div>
      {/* Portada */}
      <section className="relative isolate overflow-hidden bg-bosque">
        <img src={urlFoto('hero-lago')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bosque via-bosque/55 to-bosque/10" />
        <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-end px-4 pb-12 pt-28 sm:min-h-[80vh] sm:pb-16">
          <p className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
            <Icono nombre="montana" className="size-4" /> Puerto Manzano · Patagonia
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] text-white sm:text-6xl">
            Dormí frente al lago.<br />Despertá en el bosque.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/90">
            Tres unidades para dos, desayuno incluido y excursiones a minutos. Mirá todo, guardá lo que te guste y mandá una sola consulta.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#/catalogo" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-dorado px-6 font-bold text-bosque hover:bg-[#d8b97f]">
              Ver el catálogo <span aria-hidden="true">→</span>
            </a>
            <button
              type="button"
              onClick={() => document.getElementById('como-funciona')?.scrollIntoView()}
              className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 font-bold text-white ring-1 ring-white/50 hover:bg-white/10"
            >
              Cómo armar tu consulta
            </button>
          </div>
          <p className="mt-6 text-sm text-white/75">
            Temporada {temporada.apertura.slice(0, 4)}–{temporada.cierre.slice(2, 4)}: del 1 de noviembre al domingo de Semana Santa.
          </p>
        </div>
      </section>

      {/* Unidades */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lago">Unidades</p>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Tres formas de dormir</h2>
          <a href="#/catalogo?tipo=unidad" className="font-bold text-lago underline-offset-4 hover:underline">Comparar unidades →</a>
        </div>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {unidades.map((u, i) => (
            <a key={u.id} href={`#/item/${u.id}`} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-bosque/10 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="aspect-[4/3] overflow-hidden">
                <FotoItem item={u} prioridad={i === 0} className="transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <Etiqueta className="bg-niebla text-bosque">Para 2 · desayuno incluido</Etiqueta>
                <h3 className="mt-2 text-2xl font-semibold">{u.nombre}</h3>
                <p className="mt-1 text-tinta/80">{u.resumen}</p>
                <p className="mt-3 font-bold text-bosque">{pesos(u.precio)} <span className="font-normal text-tinta/70">por noche</span></p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Incluido */}
      <section className="bg-niebla">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lago">En el predio</p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Todo esto ya está incluido</h2>
            <p className="mt-3 max-w-lg text-tinta/80">No suma al total. Lo usás cuando quieras durante la estadía.</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {servicios.map((s) => (
                <li key={s.id}>
                  <a href={`#/item/${s.id}`} className="flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-bosque/10 hover:ring-bosque/30">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bosque text-white">
                      <Icono nombre={{ desayuno: 'taza', jacuzzi: 'agua', fogon: 'fuego', parrilla: 'parrilla', salon: 'libro' }[s.foto]} className="size-5" />
                    </span>
                    <span>
                      <span className="block font-bold text-bosque">{s.nombre}</span>
                      <span className="block text-xs text-tinta/70">Incluido{s.horario ? ` · ${s.horario}` : ''}{s.id === 'SER-PARRILLA' ? ' · turno de 2 h' : ''}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <img src={urlFoto('jacuzzi')} alt="Pileta de agua caliente al aire libre (foto ilustrativa)" loading="lazy" className="aspect-[3/4] w-full rounded-3xl object-cover" />
            <img src={urlFoto('fogon')} alt="Fogón encendido de noche (foto ilustrativa)" loading="lazy" className="mt-8 aspect-[3/4] w-full rounded-3xl object-cover" />
          </div>
        </div>
      </section>

      {/* Excursiones */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lago">Cerca del glamping</p>
        <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Lagos, bosque y cerro</h2>
        <p className="mt-3 max-w-xl text-tinta/80">Precios de ejemplo por persona. Las marcadas «Solo en verano» salen de diciembre a febrero.</p>
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-6">
          {excursiones.map((e, i) => (
            <a
              key={e.id}
              href={`#/item/${e.id}`}
              className={`group relative overflow-hidden rounded-3xl bg-lago ${i < 2 ? 'col-span-2 md:col-span-3 aspect-[16/10]' : 'col-span-1 md:col-span-2 aspect-[4/5] md:aspect-[4/3]'} ${i === 4 ? 'col-span-2 aspect-[16/10] md:col-span-2 md:aspect-[4/3]' : ''}`}
            >
              <FotoItem item={e} className="transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                {e.soloVerano && <Etiqueta className="mb-1.5 bg-dorado text-bosque"><Icono nombre="sol" className="size-3.5" /> Solo en verano</Etiqueta>}
                <h3 className="text-lg font-semibold leading-tight text-white sm:text-xl">{e.nombre}</h3>
                <p className="text-sm text-white/85">{e.duracion} · {e.precio ? `${pesos(e.precio)} p/p` : 'Sin cargo'}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="scroll-mt-28 bg-bosque text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-dorado">Sin esperar respuestas</p>
          <h2 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">Tu consulta, armada en tres pasos</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {PASOS.map(([icono, titulo, texto], i) => (
              <li key={titulo} className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/15">
                <span className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-dorado text-bosque"><Icono nombre={icono} /></span>
                  <span className="font-titulo text-sm text-white/70">Paso {i + 1}</span>
                </span>
                <h3 className="mt-4 text-2xl font-semibold text-white">{titulo}</h3>
                <p className="mt-1 text-white/80">{texto}</p>
              </li>
            ))}
          </ol>
          <a href="#/catalogo" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-dorado px-6 font-bold text-bosque hover:bg-[#d8b97f]">Empezar a buscar</a>
        </div>
      </section>

      {/* Fogón */}
      <section className="relative isolate overflow-hidden">
        <img src={urlFoto('sendero')} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-bosque/70" />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="font-titulo text-3xl leading-snug text-white sm:text-4xl">«Te esperamos con el fogón prendido, la leña lista y el lago enfrente.»</p>
        </div>
      </section>

      {/* Preguntas */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-lago">Lo que todos preguntan</p>
        <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Preguntas de cada temporada</h2>
        <div className="mt-6 divide-y divide-bosque/10 rounded-3xl bg-white ring-1 ring-bosque/10">
          {PREGUNTAS.map(([p, r]) => (
            <details key={p} className="group px-5 py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-bold text-bosque">
                {p}
                <span className="text-xl text-lago transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="pb-4 text-tinta/80">{r}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center">
          <a href="#/catalogo" className="inline-flex min-h-12 items-center rounded-xl bg-bosque px-6 font-bold text-white hover:bg-bosque-2">Ver unidades y excursiones</a>
        </p>
        <p className="mt-6 text-center text-xs text-tinta/60">Fotos ilustrativas con licencia libre, no son del predio. <a href="#/creditos" className="underline">Ver créditos</a>.</p>
      </section>
    </div>
  )
}
