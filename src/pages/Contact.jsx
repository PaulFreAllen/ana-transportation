import { useState } from 'react'
import { PageHero, Field, useValidators, usePageTitle } from '../components/ui.jsx'
import { COMPANY } from '../config.js'
import { shown } from '../components/Layout.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

const empty = { name: '', email: '', msg: '' }

export default function Contact() {
  const { t } = useI18n()
  usePageTitle(t('contact.pageTitle'))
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
    [t('contact.phone'), shown(COMPANY.phone, t('contact.hintPhone')), COMPANY.phone ? `tel:${COMPANY.phone.replace(/[^\d+]/g, '')}` : null],
    [t('contact.email'), shown(COMPANY.email, t('contact.hintEmail')), COMPANY.email ? `mailto:${COMPANY.email}` : null],
    [t('contact.address'), shown(COMPANY.address, t('contact.hintAddress')), null],
    [t('contact.hours'), shown(COMPANY.hours, t('contact.hintHours')), null],
  ].filter(d => d[1])
  function submit(e) {
    e.preventDefault()
    const x = { name: v.name(f.name), email: v.email(f.email), msg: f.msg.trim().length < 5 ? t('contact.errMessage') : '' }
    const clean = Object.fromEntries(Object.entries(x).filter(([, m]) => m)); setErr(clean)
    const first = Object.keys(clean)[0]; if (first) return document.getElementById('c-' + first)?.focus()
    setDone(true) // TODO: connect to a backend. Nothing is sent yet.
  }
  return (<>
    <PageHero eyebrow={t('contact.eyebrow')} title={t('contact.title')}>{t('contact.lead')}</PageHero>
    <section className="section"><div className="wrap two">
      <div>
        <h2 className="h2">{t('contact.reachUs')}</h2>
        {details.length ? <dl className="rows">{details.map(([k, d, href]) => <div key={k}><dt>{k}</dt><dd>{href ? <a href={href}>{d}</a> : d}</dd></div>)}</dl> : <p>{t('contact.useFormFallback')}</p>}
        <p className="reg-line">USDOT {COMPANY.usdot} · MC {COMPANY.mc}</p>
      </div>
      {done ? (
        <div className="success" role="status">
          <h3>{t('contact.successTitle')}</h3>
          <p><b>{t('contact.successBodyBold')}</b> {t('contact.successBodyRest')}</p>
          <button type="button" className="btn btn-ghost-d" onClick={() => { setF(empty); setErr({}); setDone(false) }}>{t('contact.sendAnother')}</button>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <Field id="c-name" label={t('contact.fullName')} error={err.name}><input id="c-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} aria-describedby={err.name ? 'c-name-err' : undefined} /></Field>
          <Field id="c-email" label={t('contact.emailAddress')} error={err.email}><input id="c-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!err.email} aria-describedby={err.email ? 'c-email-err' : undefined} /></Field>
          <Field id="c-msg" label={t('contact.message')} error={err.msg}><textarea id="c-msg" value={f.msg} onChange={set('msg')} aria-invalid={!!err.msg} aria-describedby={err.msg ? 'c-msg-err' : undefined} /></Field>
          <button className="btn btn-primary block" type="submit">{t('contact.sendMessage')}</button>
        </form>
      )}
    </div></section>
  </>)
}
