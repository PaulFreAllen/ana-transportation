import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { COMPANY, STEPS } from '../config.js'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${COMPANY.name}` : `${COMPANY.name} | Company Driver and Owner-Operator Opportunities`
  }, [title])
}

export const Eyebrow = ({ children }) => <p className="eyebrow"><i aria-hidden="true" />{children}</p>

export function PageHero({ eyebrow, title, children }) {
  return (
    <section className="page-hero"><div className="wrap">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1>{title}</h1>
      {children && <p className="lead">{children}</p>}
    </div></section>
  )
}

export function Steps({ to = '/apply' }) {
  return (
    <section className="section"><div className="wrap">
      <h2 className="h2">How to join ANA</h2>
      <ol className="steps">
        {STEPS.map(([t, d], i) => <li key={t}><span className="n">{String(i + 1).padStart(2, '0')}</span><b>{t}</b><span>{d}</span></li>)}
      </ol>
      <Link to={to} className="btn btn-primary">Start your application <span aria-hidden="true">→</span></Link>
    </div></section>
  )
}

export function CtaBand({ title = 'Ready to talk terms?', children }) {
  return (
    <section className="cta-band"><div className="wrap">
      <h2>{title}</h2>
      <div className="btn-row">
        <Link to="/apply?type=driver" className="btn btn-primary">Apply as a company driver <span aria-hidden="true">→</span></Link>
        <Link to="/apply?type=owner" className="btn btn-ghost">Apply as an owner-operator</Link>
        <Link to="/contact" className="btn btn-ghost">Contact our team</Link>
      </div>
      {children}
    </div></section>
  )
}

export const Rows = ({ items }) => (
  <dl className="rows">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
)

export const useValidators = () => ({
  name: v => (v.trim().length < 2 ? 'Enter your full name.' : ''),
  phone: v => (v.replace(/\D/g, '').length < 10 ? 'Enter a phone number with at least 10 digits.' : ''),
  email: v => (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? 'Enter a valid email address.' : ''),
})

export function Field({ id, label, error, children }) {
  return (
    <div className={'field' + (error ? ' invalid' : '')}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="err" id={id + '-err'} role="alert">{error}</p>}
    </div>
  )
}
