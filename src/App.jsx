import { useState } from 'react'
import { sendContact } from './contact.js'

// Fotos de Unsplash (licencia libre)
const img = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`
const HERO = '1453614512568-c4024d13c247'

const PICKS = [
  { id: '1509042239860-f550ce710b93', name: 'Flat white', price: '2,80 €' },
  { id: '1461023058943-07fcbe16d735', name: 'Cold brew', price: '3,20 €' },
  { id: '1495474472287-4d71bcdd2085', name: 'Café para llevar', price: '1,60 €' },
]

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | ok | error
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    try {
      await sendContact(form)
      setStatus('ok')
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row">
        <input name="name" placeholder="Nombre" aria-label="Nombre" value={form.name} onChange={update} required maxLength={100} autoComplete="name" />
        <input name="email" type="email" placeholder="Email" aria-label="Email" value={form.email} onChange={update} required maxLength={200} autoComplete="email" />
      </div>
      <textarea name="message" rows={4} placeholder="¿En qué te ayudamos?" aria-label="Mensaje" value={form.message} onChange={update} required maxLength={2000} />
      <button className="btn" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : 'Enviar'}
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {status === 'ok' && <span className="ok">¡Gracias! Te respondemos pronto.</span>}
        {status === 'error' && <span className="err">No se pudo enviar. Inténtalo de nuevo.</span>}
      </p>
    </form>
  )
}

export default function App() {
  return (
    <>
      <header className="hero" style={{ '--hero': `url(${img(HERO, 1800)})` }}>
        <nav className="nav">
          <a href="#" className="logo">La Esquina</a>
          <a href="#contacto" className="nav-cta">Contacto</a>
        </nav>
        <div className="hero-inner">
          <p className="eyebrow">Café de especialidad · desde 2014</p>
          <h1>Tu café de barrio,<br />hecho con calma.</h1>
          <a className="btn" href="#carta">Ver la carta</a>
        </div>
      </header>

      <main>
        <section id="carta" className="section">
          <div className="section-head">
            <h2>Lo que más pedís</h2>
            <p>Grano tostado en el barrio y bollería del día.</p>
          </div>
          <div className="cards">
            {PICKS.map((p) => (
              <article key={p.id} className="card">
                <img src={img(p.id, 700)} alt={p.name} loading="lazy" width="700" height="525" />
                <div className="card-body">
                  <h3>{p.name}</h3>
                  <span className="price">{p.price}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="contacto" className="section split">
          <div className="info">
            <h2>Visítanos</h2>
            <p className="address">Calle del Olivo 12 · Barrio de la Estación</p>
            <dl className="hours">
              <dt>Lun – Vie</dt><dd>7:30 – 19:00</dd>
              <dt>Sábado</dt><dd>9:00 – 20:00</dd>
              <dt>Domingo</dt><dd>9:00 – 14:00</dd>
            </dl>
          </div>
          <div>
            <h2>Escríbenos</h2>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Café La Esquina · Cafetería ficticia de práctica · Fotos: Unsplash
      </footer>
    </>
  )
}
