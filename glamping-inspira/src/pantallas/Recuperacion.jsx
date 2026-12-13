import { useState } from 'react'
import { leerCopia } from '../domain/esquema.js'
import { useApp } from '../estado.jsx'
import { Aviso, Boton, claseInput } from '../ui.jsx'

/** Se muestra si la copia guardada es inválida. Nunca se resiembra sola. */
export default function Recuperacion({ error }) {
  const { restaurar, reiniciarConSemilla } = useApp()
  const [texto, setTexto] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const [msg, setMsg] = useState(null)
  const revision = texto.trim() ? leerCopia(texto) : null
  const bajar = () => {
    const url = URL.createObjectURL(new Blob([error?.raw ?? ''], { type: 'text/plain' }))
    Object.assign(document.createElement('a'), { href: url, download: 'glamping-inspira-copia-danada.txt' }).click()
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold">No pudimos abrir tus datos guardados</h1>
      <Aviso tipo="error" className="mt-4">{error?.error?.mensaje} ({error?.error?.codigo}). No cambiamos nada: la copia sigue guardada como estaba.</Aviso>
      <div className="mt-6 flex flex-col gap-3">
        <Boton variante="secundario" onClick={bajar}>Descargar la copia dañada</Boton>
        <label htmlFor="rest" className="mt-2 text-sm font-bold text-bosque">Restaurar desde una copia válida</label>
        <textarea id="rest" rows={5} className={claseInput} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pegá el JSON de una copia" />
        {revision && !revision.ok && <Aviso tipo="error">{revision.error.mensaje}</Aviso>}
        {revision?.ok && <Boton onClick={() => { const r = restaurar(texto); if (!r.ok) setMsg(r.error.mensaje) }}>Restaurar esta copia</Boton>}
        {!confirmar ? (
          <Boton variante="fantasma" onClick={() => setConfirmar(true)}>Empezar de cero con los datos de ejemplo…</Boton>
        ) : (
          <Aviso tipo="alerta">
            <p>Esto reemplaza la copia dañada por los datos de ejemplo. Solo toca la clave de esta app.</p>
            <div className="mt-2 flex gap-2">
              <Boton variante="peligro" onClick={() => { const r = reiniciarConSemilla(); if (!r.ok) setMsg(r.error.mensaje) }}>Sí, reemplazar</Boton>
              <Boton variante="fantasma" onClick={() => setConfirmar(false)}>Cancelar</Boton>
            </div>
          </Aviso>
        )}
        {msg && <Aviso tipo="error">{msg}</Aviso>}
      </div>
    </main>
  )
}
