// Envía el formulario a la tabla public.contact_messages de Supabase.
// La clave publicable es pública por diseño: la RLS solo permite INSERT anónimo.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://gljjueusglrcjfnplnwi.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_PTJjxsabQJ4Ev76CYhVoqg_wOOFGL1s'

export async function sendContact({ name, email, message }) {
  const res = await fetch(`${URL}/rest/v1/contact_messages`, {
    method: 'POST',
    headers: {
      apikey: KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Error ${res.status}: ${text}`)
  }
}
