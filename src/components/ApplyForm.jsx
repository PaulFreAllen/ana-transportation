import { useState } from 'react'
import { Field, useValidators } from './ui.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

const empty = { name: '', phone: '', email: '', type: '', dtype: '', own: '', truck: '', msg: '', website: '' }

function getEndpoint() {
  const direct = import.meta.env.VITE_APPLICATION_ENDPOINT?.trim()
  if (direct) return direct
  const base = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  return base ? `${base}/functions/v1/submit-application` : ''
}

export default function ApplyForm({ initialType = '' }) {
  const { t } = useI18n()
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
    const phoneErr = v.phone(f.phone) || (phoneDigits.length > 15 ? t('applyForm.errPhoneRange') : '')
    const e = { name: v.name(f.name), phone: phoneErr, email: v.email(f.email) }
    if (!f.type) e.type = t('applyForm.errType')
    if (f.type === 'driver') {
      if (!f.dtype) e.dtype = t('applyForm.errDtype')
      if (!f.own) e.own = t('applyForm.errOwn')
    }
    if (f.type === 'owner' && f.truck.trim().length < 3) e.truck = t('applyForm.errTruck')
    return Object.fromEntries(Object.entries(e).filter(([, m]) => m))
  }

  function localizeServerErrors(serverErrors) {
    const keyMap = {
      name: 'applyForm.errName',
      phone: 'applyForm.errPhoneRange',
      email: 'applyForm.errEmail',
      type: 'applyForm.errType',
      dtype: 'applyForm.errDtype',
      own: 'applyForm.errOwn',
      truck: 'applyForm.errTruck',
    }
    const localized = {}
    for (const [k, msg] of Object.entries(serverErrors)) {
      localized[k] = keyMap[k] ? t(keyMap[k]) : msg
    }
    return localized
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
      setSubmitError(t('applyForm.errNotConfigured'))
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
          const localized = localizeServerErrors(data.errors)
          setErrors(localized)
          const firstServerErr = Object.keys(localized)[0]
          if (firstServerErr) document.getElementById(firstServerErr)?.focus()
        }
        if (res.status === 429) {
          setSubmitError(t('applyForm.errRateLimit'))
        } else {
          setSubmitError(t('applyForm.errGeneric'))
        }
        return
      }

      setDone(true)
    } catch {
      setSubmitError(t('applyForm.errNetwork'))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return (
    <div className="success" role="status">
      <h3>{t('applyForm.successTitle')}</h3>
      <p>{t('applyForm.successBody')}</p>
      <button type="button" className="btn btn-ghost-d" onClick={() => { setF({ ...empty, type: initialType }); setErrors({}); setSubmitError(''); setDone(false) }}>{t('applyForm.submitAnother')}</button>
    </div>
  )

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="company_website">{t('applyForm.companyWebsite')}</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
      </div>
      <div className="f2">
        <Field id="name" label={t('applyForm.fullName')} error={errors.name}><input id="name" autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} /></Field>
        <Field id="phone" label={t('applyForm.phone')} error={errors.phone}><input id="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} /></Field>
      </div>
      <Field id="email" label={t('applyForm.emailAddress')} error={errors.email}><input id="email" type="email" autoComplete="email" maxLength={254} value={f.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} /></Field>
      <Field id="type" label={t('applyForm.opportunityType')} error={errors.type}>
        <select id="type" value={f.type} onChange={set('type')} aria-invalid={!!errors.type} aria-describedby={errors.type ? 'type-err' : undefined}>
          <option value="">{t('applyForm.selectOne')}</option><option value="driver">{t('applyForm.companyDriver')}</option><option value="owner">{t('applyForm.ownerOperator')}</option>
        </select>
      </Field>
      {f.type === 'driver' && <>
        <Field id="dtype" label={t('applyForm.driverType')} error={errors.dtype}>
          <select id="dtype" value={f.dtype} onChange={set('dtype')} aria-invalid={!!errors.dtype} aria-describedby={errors.dtype ? 'dtype-err' : undefined}>
            <option value="">{t('applyForm.selectOne')}</option>
            <option value="Solo">{t('applyForm.solo')}</option>
            <option value="Team">{t('applyForm.team')}</option>
          </select>
        </Field>
        <fieldset className={'field' + (errors.own ? ' invalid' : '')} aria-describedby={errors.own ? 'own-err' : undefined}><legend>{t('applyForm.ownsTruck')}</legend>
          <div className="radios">{[['Yes', t('applyForm.yes')], ['No', t('applyForm.no')]].map(([val, label]) => <label key={val}><input id={val === 'Yes' ? 'own' : undefined} type="radio" name="own" checked={f.own === val} onChange={() => { setF(prev => ({ ...prev, own: val })); if (errors.own) setErrors(prev => { const next = { ...prev }; delete next.own; return next }) }} aria-invalid={!!errors.own} /> {label}</label>)}</div>
          {errors.own && <p className="err" id="own-err" role="alert">{errors.own}</p>}
        </fieldset>
      </>}
      {f.type === 'owner' && <Field id="truck" label={t('applyForm.truckInfo')} error={errors.truck}><input id="truck" maxLength={500} placeholder={t('applyForm.truckPlaceholder')} value={f.truck} onChange={set('truck')} aria-invalid={!!errors.truck} aria-describedby={errors.truck ? 'truck-err' : undefined} /></Field>}
      <Field id="msg" label={t('applyForm.additionalMessage')}><textarea id="msg" maxLength={2000} value={f.msg} onChange={set('msg')} /></Field>
      {submitError && <p className="form-alert" role="alert">{submitError}</p>}
      <button className="btn btn-primary block" type="submit" disabled={submitting}>{submitting ? t('applyForm.submitting') : t('applyForm.submit')}</button>
    </form>
  )
}
