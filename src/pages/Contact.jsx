import { useState } from 'react'
import { PageHero, Field, useValidators, usePageTitle } from '../components/ui.jsx'
import { COMPANY } from '../config.js'
import { shown } from '../components/Layout.jsx'

const empty = { name: '', email: '', msg: '' }

export default function Contact() {
  usePageTitle('Contact')
  const v = useValidators()
  const [f, setF] = useState(empty)
  const [err, setErr] = useState({})
  const [done, setDone] = useState(false)
  const set = k => e => {
    const val = e.target.value
    setF(prev => ({ ...prev, [k]: val }))
    if (err[k]) setErr(prev => { const next = { ...prev }; delete next[k]; return next })
  }
  const details = [
    ['Phone', shown(COMPANY.phone, 'Add phone in config.js'), COMPANY.phone ? `tel:${COMPANY.phone.replace(/[^\d+]/g, '')}` : null],
    ['Email', shown(COMPANY.email, 'Add email in config.js'), COMPANY.email ? `mailto:${COMPANY.email}` : null],
    ['Address', shown(COMPANY.address, 'Add address in config.js'), null],
    ['Hours', shown(COMPANY.hours, 'Add hours in config.js'), null],
  ].filter(d => d[1])
  function submit(e) {
    e.preventDefault()
    const x = { name: v.name(f.name), email: v.email(f.email), msg: f.msg.trim().length < 5 ? 'Write a short message.' : '' }
    const clean = Object.fromEntries(Object.entries(x).filter(([, m]) => m)); setErr(clean)
    const first = Object.keys(clean)[0]; if (first) return document.getElementById('c-' + first)?.focus()
    setDone(true) // TODO: connect to a backend. Nothing is sent yet.
  }
  return (<>
    <PageHero eyebrow="Contact" title="Contact our team">Questions about pay, costs or which path fits you? Ask before you apply.</PageHero>
    <section className="section"><div className="wrap two">
      <div>
        <h2 className="h2">Reach us</h2>
        {details.length ? <dl className="rows">{details.map(([k, d, href]) => <div key={k}><dt>{k}</dt><dd>{href ? <a href={href}>{d}</a> : d}</dd></div>)}</dl> : <p>Use the form to send a message.</p>}
        <p className="reg-line">USDOT {COMPANY.usdot} · MC {COMPANY.mc}</p>
      </div>
      {done ? (
        <div className="success" role="status">
          <h3>Form complete</h3>
          <p><b>This version does not send anything yet.</b> Connect the form to a backend before launch.</p>
          <button type="button" className="btn btn-ghost-d" onClick={() => { setF(empty); setErr({}); setDone(false) }}>Send another message</button>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <Field id="c-name" label="Full name" error={err.name}><input id="c-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} aria-describedby={err.name ? 'c-name-err' : undefined} /></Field>
          <Field id="c-email" label="Email address" error={err.email}><input id="c-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!err.email} aria-describedby={err.email ? 'c-email-err' : undefined} /></Field>
          <Field id="c-msg" label="Message" error={err.msg}><textarea id="c-msg" value={f.msg} onChange={set('msg')} aria-invalid={!!err.msg} aria-describedby={err.msg ? 'c-msg-err' : undefined} /></Field>
          <button className="btn btn-primary block" type="submit">Send message</button>
        </form>
      )}
    </div></section>
  </>)
}
