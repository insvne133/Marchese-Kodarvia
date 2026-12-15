import { FOTOS, urlFoto } from '../fotos.js'
import { Titulo } from '../ui.jsx'

export default function Creditos() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Titulo sobre="Atribución" bajada="Fotos ilustrativas con licencia libre de Wikimedia Commons. No muestran el predio real. Las fotos se redimensionaron y convirtieron a WebP; no se alteró su contenido.">Créditos de fotos</Titulo>
      <ul className="grid gap-3 sm:grid-cols-2">
        {Object.entries(FOTOS).map(([k, f]) => (
          <li key={k} className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-bosque/10">
            <img src={urlFoto(k)} alt="" loading="lazy" className="size-20 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 text-sm">
              <p className="font-bold text-bosque">{f.alt}</p>
              <p>{f.autor} · {f.licencia}</p>
              <a href={f.fuente} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-lago underline">Ver original en Wikimedia Commons</a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-tinta/75">Tipografías Fraunces y Nunito Sans (SIL Open Font License), servidas desde el propio sitio.</p>
    </div>
  )
}
