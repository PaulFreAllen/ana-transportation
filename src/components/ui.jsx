import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { COMPANY } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'

export function usePageTitle(title) {
  const { t } = useI18n()
  useEffect(() => {
    document.title = title
      ? t('meta.pageTitle', { title, company: COMPANY.name })
      : t('meta.defaultTitle', { company: COMPANY.name })
  }, [title, t])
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
  const { t } = useI18n()
  const items = t('steps.items')
  return (
    <section className="section"><div className="wrap">
      <h2 className="h2">{t('steps.title')}</h2>
      <ol className="steps">
        {items.map(([title, desc], i) => <li key={i}><span className="n">{String(i + 1).padStart(2, '0')}</span><b>{title}</b><span>{desc}</span></li>)}
      </ol>
      <Link to={to} className="btn btn-primary">{t('steps.cta')} <span aria-hidden="true">→</span></Link>
    </div></section>
  )
}

export function CtaBand({ title, children }) {
  const { t } = useI18n()
  return (
    <section className="cta-band"><div className="wrap">
      <h2>{title ?? t('ctaBand.defaultTitle')}</h2>
      <div className="btn-row">
        <Link to="/apply" className="btn btn-primary">{t('ctaBand.applyNow')} <span aria-hidden="true">→</span></Link>
        <Link to="/contact" className="btn btn-ghost">{t('ctaBand.contactTeam')}</Link>
      </div>
      {children}
    </div></section>
  )
}

export const Rows = ({ items }) => (
  <dl className="rows">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
)

export const useValidators = () => {
  const { t } = useI18n()
  return {
    name: v => (v.trim().length < 2 ? t('applyForm.errName') : ''),
    phone: v => (v.replace(/\D/g, '').length < 10 ? t('applyForm.errPhoneMin') : ''),
    email: v => (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? t('applyForm.errEmail') : ''),
  }
}

export function Field({ id, label, error, children }) {
  return (
    <div className={'field' + (error ? ' invalid' : '')}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="err" id={id + '-err'} role="alert">{error}</p>}
    </div>
  )
}
