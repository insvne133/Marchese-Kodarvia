// Genera src/domain/semilla.json aplicando los antecedentes sintéticos con el motor real.
import { writeFileSync } from 'node:fs'
import { estadoBase, COMANDOS_SEMILLA, COMANDO_RECHAZADO_SEMILLA, PROPUESTAS_SEMILLA } from '../src/domain/base.js'
import { despachar } from '../src/domain/motor.js'

let estado = estadoBase()
for (const c of COMANDOS_SEMILLA) {
  const r = despachar(estado, c)
  if (!r.ok) throw new Error(`${c.id}: ${r.error.mensaje}`)
  estado = r.estado
}
const rech = despachar(estado, COMANDO_RECHAZADO_SEMILLA)
if (rech.ok) throw new Error('El comando 6 debía rechazarse')
estado.comandos.push({ ...COMANDO_RECHAZADO_SEMILLA, estado: 'rechazado', revisionResultante: null, resultado: null, error: rech.error })
estado.entidades.propuestas.push(...structuredClone(PROPUESTAS_SEMILLA))
writeFileSync(new URL('../src/domain/semilla.json', import.meta.url), JSON.stringify(estado, null, 1) + '\n')
console.log('semilla.json: revisión', estado.revision, '·', estado.comandos.length, 'comandos ·', estado.eventos.length, 'eventos')
