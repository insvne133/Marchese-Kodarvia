import { TIPOS } from '../domain/catalogo.js'
import { agregarALista, estaEnLista, quitarDeLista } from '../domain/lista.js'
import { useApp } from '../estado.jsx'
import { cx, ESTILO_TIPO, Etiqueta, FotoItem, Icono, precioTexto } from '../ui.jsx'

/** Guarda en la lista y avisa si reemplaza la unidad anterior. */
export function useGuardar() {
  const { lista, setLista, setAviso, estado } = useApp()
  const nombre = (id) => estado.entidades.catalogo.find((i) => i.id === id)?.nombre ?? id
  return {
    enLista: (id) => estaEnLista(lista, id),
    alternar: (item) => {
      if (estaEnLista(lista, item.id)) {
        setLista((l) => quitarDeLista(l, item.id))
        setAviso({ tipo: 'info', texto: `Sacamos ${item.nombre} de tu lista.` })
        return
      }
      const { lista: nueva, aviso } = agregarALista(lista, item)
      setLista(nueva)
      setAviso(
        aviso
          ? { tipo: 'alerta', texto: `Solo se guarda una unidad: reemplazamos ${nombre(aviso.anterior)} por ${item.nombre}.` }
          : { tipo: 'ok', texto: `${item.nombre}: ya está en tu lista.` },
      )
    },
  }
}

export function BotonGuardar({ item, className = '' }) {
  const { enLista, alternar } = useGuardar()
  const esta = enLista(item.id)
  return (
    <button
      type="button"
      onClick={() => alternar(item)}
      aria-pressed={esta}
      aria-label={esta ? `${item.nombre} ya está en tu lista. Tocá para sacarla` : `Guardar ${item.nombre} en mi lista`}
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors',
        esta ? 'bg-niebla text-bosque ring-1 ring-bosque/30' : item.tipo === 'excursion' ? 'bg-lago text-white hover:bg-lago-osc' : 'bg-bosque text-white hover:bg-bosque-2',
        className,
      )}
    >
      <Icono nombre={esta ? 'check' : 'corazon'} className="size-4" />
      {esta ? 'Ya está en tu lista' : item.tipo === 'unidad' ? 'Elegir esta unidad' : 'Guardar'}
    </button>
  )
}

export function TarjetaItem({ item, noDisponible }) {
  const borde = { unidad: 'border-t-bosque', servicio: 'border-t-dorado', excursion: 'border-t-lago' }[item.tipo]
  return (
    <article className={cx('flex h-full flex-col overflow-hidden rounded-3xl border-t-4 bg-white shadow-sm ring-1 ring-bosque/10', borde)}>
      <a href={`#/item/${item.id}`} className="relative block aspect-[16/10] overflow-hidden" tabIndex={-1} aria-hidden="true">
        <FotoItem item={item} />
        {item.soloVerano && (
          <Etiqueta className="absolute left-3 top-3 bg-dorado text-bosque"><Icono nombre="sol" className="size-3.5" /> Solo en verano</Etiqueta>
        )}
      </a>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <Etiqueta className={ESTILO_TIPO[item.tipo]}>{TIPOS[item.tipo].etiqueta}</Etiqueta>
          <span className={cx('text-sm font-bold', item.precioTipo === 'incluido' || item.precio === 0 ? 'text-[#1d5b33]' : 'text-bosque')}>{precioTexto(item)}</span>
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug">
          <a href={`#/item/${item.id}`} className="hover:underline">{item.nombre}</a>
        </h3>
        <p className="mt-1 flex-1 text-sm text-tinta/80">{item.resumen}</p>
        {noDisponible && <p className="mt-2 text-xs font-bold text-[#7d2222]">No disponible en tu fecha de llegada</p>}
        <div className="mt-4 flex gap-2">
          <BotonGuardar item={item} className="flex-1" />
          <a href={`#/item/${item.id}`} className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-bosque ring-1 ring-bosque/20 hover:bg-niebla">
            Ficha<span className="sr-only"> de {item.nombre}</span>
          </a>
        </div>
      </div>
    </article>
  )
}
