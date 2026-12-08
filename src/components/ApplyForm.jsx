import { useState } from 'react'
import { Field, useValidators } from './ui.jsx'

const empty = { name: '', phone: '', email: '', type: '', dtype: '', own: '', truck: '', msg: '', website: '' }

function getEndpoint() {
  const direct = import.meta.env.VITE_APPLICATION_ENDPOINT?.trim()
  if (direct) return direct
  const base = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  return base ? `${base}/functions/v1/submit-application` : ''
}

export default function ApplyForm({ initialType = '' }) {
  const v = useValidators()
  const [f, setF] = useState({ ...empty, type: initialType })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const set = k => e => {
    const val = e.target.value
    setF(prev => ({ ...prev, [k]: val }))
    if (submitError) setSubmitError('')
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
    const phoneDigits = f.phone.replace(/\D/g, '')
    const phoneErr = v.phone(f.phone) || (phoneDigits.length > 15 ? 'Enter a phone number with 10 to 15 digits.' : '')
    const e = { name: v.name(f.name), phone: phoneErr, email: v.email(f.email) }
    if (!f.type) e.type = 'Choose Company Driver or Owner-Operator.'
    if (f.type === 'driver') { if (!f.dtype) e.dtype = 'Choose Solo or Team.'; if (!f.own) e.own = 'Select Yes or No.' }
    if (f.type === 'owner' && f.truck.trim().length < 3) e.truck = 'Describe your truck (year, make, model, trailer type).'
    return Object.fromEntries(Object.entries(e).filter(([, m]) => m))
  }
  async function submit(ev) {
    ev.preventDefault()
    if (submitting) return
    setSubmitError('')
    const e = validate(); setErrors(e)
    const first = Object.keys(e)[0]
    if (first) { document.getElementById(first)?.focus(); return }

    const endpoint = getEndpoint()
    if (!endpoint) {
      setSubmitError('Application service is not configured yet. Please contact the ANA team directly.')
      return
    }

    setSubmitting(true)
    try {
      const headers = { 'Content-Type': 'application/json' }
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
      if (anonKey) {
        headers.apikey = anonKey
        headers.Authorization = `Bearer ${anonKey}`
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: f.name,
          phone: f.phone,
          email: f.email,
          type: f.type,
          dtype: f.type === 'driver' ? f.dtype : '',
          own: f.type === 'driver' ? f.own : '',
          truck: f.type === 'owner' ? f.truck : '',
          msg: f.msg,
          website: f.website,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data?.errors && typeof data.errors === 'object') {
          setErrors(data.errors)
          const firstServerErr = Object.keys(data.errors)[0]
          if (firstServerErr) document.getElementById(firstServerErr)?.focus()
        }
        setSubmitError(data?.error || 'Could not submit your application. Please try again.')
        return
      }

      setDone(true)
    } catch {
      setSubmitError('Network error while submitting your application. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return (
    <div className="success" role="status">
      <h3>Application received</h3>
      <p>Thank you for applying to ANA Transportation Inc. Our recruiting team has received your details and will contact you soon.</p>
      <button type="button" className="btn btn-ghost-d" onClick={() => { setF({ ...empty, type: initialType }); setErrors({}); setSubmitError(''); setDone(false) }}>Submit another application</button>
    </div>
  )

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
      </div>
      <div className="f2">
        <Field id="name" label="Full name" error={errors.name}><input id="name" autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} /></Field>
        <Field id="phone" label="Phone number" error={errors.phone}><input id="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} /></Field>
      </div>
      <Field id="email" label="Email address" error={errors.email}><input id="email" type="email" autoComplete="email" maxLength={254} value={f.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} /></Field>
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
      {f.type === 'owner' && <Field id="truck" label="Truck information" error={errors.truck}><input id="truck" maxLength={500} placeholder="Year, make, model, trailer type" value={f.truck} onChange={set('truck')} aria-invalid={!!errors.truck} aria-describedby={errors.truck ? 'truck-err' : undefined} /></Field>}
      <Field id="msg" label="Additional message (optional)"><textarea id="msg" maxLength={2000} value={f.msg} onChange={set('msg')} /></Field>
      {submitError && <p className="form-alert" role="alert">{submitError}</p>}
      <button className="btn btn-primary block" type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit application'}</button>
    </form>
  )
}
