import { nombreActor } from '../domain/motor.js'
import { cx, Etiqueta } from '../ui.jsx'

const COLOR_ESTADO = {
  Recibida: 'bg-[#dbe9f1] text-lago-osc',
  'En revisión': 'bg-[#fbf1dc] text-[#6b4d12]',
  Resuelta: 'bg-[#e3f1e6] text-[#1d5b33]',
  Anulada: 'bg-[#eee] text-tinta/70',
  pendiente: 'bg-[#fbf1dc] text-[#6b4d12]',
  aprobada: 'bg-[#e3f1e6] text-[#1d5b33]',
  rechazada: 'bg-[#fbe6e4] text-[#7d2222]',
  reservada: 'bg-niebla text-bosque',
  consumida: 'bg-[#e3f1e6] text-[#1d5b33]',
  liberada: 'bg-[#eee] text-tinta/70',
}
export const EstadoBadge = ({ estado, className }) => <Etiqueta className={cx(COLOR_ESTADO[estado] ?? 'bg-niebla', className)}>{estado}</Etiqueta>
export const Actor = ({ id }) => <span title={id}>{nombreActor(id)}</span>
export const fechaHora = (iso) => {
  try {
    return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date(iso))
  } catch {
    return iso
  }
}
export const CAMPO_NOMBRE = { entrada: 'Entrada', salida: 'Salida', huespedes: 'Huéspedes', unidadId: 'Unidad', liberar: 'Liberar cupo', precio: 'Precio', archivado: 'Archivado' }
export const describirCambios = (cambios) =>
  Object.entries(cambios).map(([k, v]) => `${CAMPO_NOMBRE[k] ?? k}: ${typeof v === 'boolean' ? (v ? 'sí' : 'no') : v}`).join(' · ')
