import { useState } from 'react'
import { sendContact } from './contact.js'

const MENU = [
  { name: 'Espresso', desc: 'Tueste medio, origen Colombia.', price: '1,60 €' },
  { name: 'Flat white', desc: 'Doble ristretto con leche texturizada.', price: '2,80 €' },
  { name: 'Cold brew', desc: '18 horas de infusión en frío.', price: '3,20 €' },
  { name: 'Medialunas', desc: 'De manteca, horneadas cada mañana.', price: '1,40 €' },
  { name: 'Tostada de masa madre', desc: 'Con tomate, aceite de oliva y sal en escamas.', price: '3,50 €' },
  { name: 'Tarta del día', desc: 'Pregunta en la barra: cambia cada día.', price: '3,90 €' },
]

const HOURS = [
  ['Lunes a viernes', '7:30 – 19:00'],
  ['Sábado', '9:00 – 20:00'],
  ['Domingo', '9:00 – 14:00'],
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
      <label>
        Nombre
        <input name="name" value={form.name} onChange={update} required maxLength={100} autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={update} required maxLength={200} autoComplete="email" />
      </label>
      <label>
        Mensaje
        <textarea name="message" rows={5} value={form.message} onChange={update} required maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : 'Enviar mensaje'}
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {status === 'ok' && <span className="ok">¡Gracias! Recibimos tu mensaje y te responderemos pronto.</span>}
        {status === 'error' && <span className="err">No pudimos enviar el mensaje. Inténtalo de nuevo en un momento.</span>}
      </p>
    </form>
  )
}

export default function App() {
  return (
    <>
      <header className="nav">
        <a href="#inicio" className="logo">☕ Café La Esquina</a>
        <nav>
          <a href="#carta">Carta</a>
          <a href="#visitanos">Visítanos</a>
          <a href="#contacto">Contacto</a>
        </nav>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="hero-inner">
            <p className="eyebrow">Café de barrio desde 2014</p>
            <h1>El café de siempre, en la esquina de siempre.</h1>
            <p className="lead">
              Café de especialidad, pastelería casera y una mesa junto a la ventana
              para empezar el día sin prisas.
            </p>
            <div className="hero-actions">
              <a className="btn" href="#carta">Ver la carta</a>
              <a className="btn btn-ghost" href="#contacto">Escríbenos</a>
            </div>
          </div>
        </section>

        <section className="features">
          <div><span>🌱</span><h3>Grano de origen</h3><p>Tostado en pequeños lotes por un tostador local.</p></div>
          <div><span>🥐</span><h3>Horno propio</h3><p>Todo lo dulce sale de nuestra cocina cada mañana.</p></div>
          <div><span>🐾</span><h3>Pet friendly</h3><p>Tu perro también es vecino: agua y galleta incluidas.</p></div>
        </section>

        <section id="carta" className="section">
          <h2>Nuestra carta</h2>
          <ul className="menu">
            {MENU.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                </div>
                <span className="price">{item.price}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="visitanos" className="section visit">
          <div>
            <h2>Visítanos</h2>
            <p className="address">Calle del Olivo 12<br />Barrio de la Estación</p>
            <p>A dos minutos de la parada de metro, con terraza al sol por la mañana.</p>
          </div>
          <table className="hours">
            <tbody>
              {HOURS.map(([d, h]) => (
                <tr key={d}><th scope="row">{d}</th><td>{h}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="contacto" className="section contact">
          <h2>Contacto</h2>
          <p>¿Reservas para grupos, encargos de tartas o simplemente una pregunta? Escríbenos.</p>
          <ContactForm />
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Café La Esquina · Cafetería ficticia creada como práctica.</p>
      </footer>
    </>
  )
}
