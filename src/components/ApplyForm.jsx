import { useState } from 'react'
import { Field, useValidators } from './ui.jsx'

const empty = { name: '', phone: '', email: '', type: '', dtype: '', own: '', truck: '', msg: '' }

export default function ApplyForm({ initialType = '' }) {
  const v = useValidators()
  const [f, setF] = useState({ ...empty, type: initialType })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)
  const set = k => e => {
    const val = e.target.value
    setF(prev => ({ ...prev, [k]: val }))
    if (errors[k] || k === 'type') {
      setErrors(prev => {
        const next = { ...prev }
        delete next[k]
        if (k === 'type') { delete next.dtype; delete next.own; delete next.truck }
        return next
      })
    }
  }

  function validate() {
    const e = { name: v.name(f.name), phone: v.phone(f.phone), email: v.email(f.email) }
    if (!f.type) e.type = 'Choose Company Driver or Owner-Operator.'
    if (f.type === 'driver') { if (!f.dtype) e.dtype = 'Choose Solo or Team.'; if (!f.own) e.own = 'Select Yes or No.' }
    if (f.type === 'owner' && f.truck.trim().length < 3) e.truck = 'Describe your truck (year, make, model, trailer type).'
    return Object.fromEntries(Object.entries(e).filter(([, m]) => m))
  }
  function submit(ev) {
    ev.preventDefault()
    const e = validate(); setErrors(e)
    const first = Object.keys(e)[0]
    if (first) { document.getElementById(first)?.focus(); return }
    // TODO: send `f` to your backend / form service here. Nothing is sent or stored yet.
    setDone(true)
  }

  if (done) return (
    <div className="success" role="status">
      <h3>Form complete</h3>
      <p>Your details passed validation. <b>This version does not send or store anything yet.</b> Until the form is connected to a backend, please use the contact details on the Contact page.</p>
      <button type="button" className="btn btn-ghost-d" onClick={() => { setF({ ...empty, type: initialType }); setErrors({}); setDone(false) }}>Fill in another</button>
    </div>
  )

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="f2">
        <Field id="name" label="Full name" error={errors.name}><input id="name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} /></Field>
        <Field id="phone" label="Phone number" error={errors.phone}><input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} /></Field>
      </div>
      <Field id="email" label="Email address" error={errors.email}><input id="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} /></Field>
      <Field id="type" label="Opportunity type" error={errors.type}>
        <select id="type" value={f.type} onChange={set('type')} aria-invalid={!!errors.type} aria-describedby={errors.type ? 'type-err' : undefined}>
          <option value="">Select one</option><option value="driver">Company Driver</option><option value="owner">Owner-Operator</option>
        </select>
      </Field>
      {f.type === 'driver' && <>
        <Field id="dtype" label="Driver type" error={errors.dtype}>
          <select id="dtype" value={f.dtype} onChange={set('dtype')} aria-invalid={!!errors.dtype} aria-describedby={errors.dtype ? 'dtype-err' : undefined}><option value="">Select one</option><option>Solo</option><option>Team</option></select>
        </Field>
        <fieldset className={'field' + (errors.own ? ' invalid' : '')} aria-describedby={errors.own ? 'own-err' : undefined}><legend>Do you own a truck?</legend>
          <div className="radios">{['Yes', 'No'].map(o => <label key={o}><input id={o === 'Yes' ? 'own' : undefined} type="radio" name="own" checked={f.own === o} onChange={() => { setF(prev => ({ ...prev, own: o })); if (errors.own) setErrors(prev => { const next = { ...prev }; delete next.own; return next }) }} aria-invalid={!!errors.own} /> {o}</label>)}</div>
          {errors.own && <p className="err" id="own-err" role="alert">{errors.own}</p>}
        </fieldset>
      </>}
      {f.type === 'owner' && <Field id="truck" label="Truck information" error={errors.truck}><input id="truck" placeholder="Year, make, model, trailer type" value={f.truck} onChange={set('truck')} aria-invalid={!!errors.truck} aria-describedby={errors.truck ? 'truck-err' : undefined} /></Field>}
      <Field id="msg" label="Additional message (optional)"><textarea id="msg" value={f.msg} onChange={set('msg')} /></Field>
      <button className="btn btn-primary block" type="submit">Submit application</button>
    </form>
  )
}
