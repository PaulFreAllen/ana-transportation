import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { COMPANY } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'
import LanguagePopover from './LanguagePopover.jsx'

const dev = import.meta.env.DEV
export const shown = (v, hint) => v || (dev ? hint : null)

const logoSrc = `${import.meta.env.BASE_URL}logo.png`

export default function Layout() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname, search])
  useEffect(() => {
    const targets = document.querySelectorAll('.section h2, .card, .path, .steps li, .cta-band .wrap, .note')
    if (!targets.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('above')
          entry.target.classList.add('in')
        } else {
          entry.target.classList.remove('in')
          if (entry.boundingClientRect.top < 0) entry.target.classList.add('above')
          else entry.target.classList.remove('above')
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    targets.forEach((el) => {
      el.classList.add('reveal')
      if (el.matches('.card, .path, .steps li')) {
        const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el)
        el.style.setProperty('--d', `${Math.min(siblingIndex, 5) * 90}ms`)
      }
      io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    const onOutside = e => { if (!e.target.closest('.site-header')) setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
    }
  }, [open])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('ana-theme', theme) } catch (e) {}
  }, [theme])
  const links = [
    ['/', t('nav.home')],
    ['/about', t('nav.about')],
    ['/drivers', t('nav.drivers')],
    ['/owner-operators', t('nav.ownerOperators')],
    ['/contact', t('nav.contact')],
  ]
  return (
    <>
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <header className="site-header">
        <div className="wrap bar">
          <Link to="/" className="brand" aria-label={t('nav.homeAria', { company: COMPANY.name })}><img src={logoSrc} alt={COMPANY.name} width="151" height="56" /></Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? t('nav.close') : t('nav.menu')}</button>
          <nav id="nav" className={'main-nav' + (open ? ' open' : '')} aria-label={t('nav.mainAria')}>
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}
            <div className="nav-tools">
              <LanguagePopover />
              <button type="button" className="theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark')}>{theme === 'dark' ? '☀' : '☾'}</button>
            </div>
            <Link to="/apply" className="btn btn-primary">{t('nav.applyNow')} <span aria-hidden="true">→</span></Link>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="f-row">
            <Link to="/" className="f-logo" aria-label={t('nav.homeAria', { company: COMPANY.name })}><img src={logoSrc} alt={COMPANY.name} width="129" height="48" /></Link>
            <nav className="f-nav" aria-label={t('nav.footerAria')}>
              <ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}<li><Link to="/apply">{t('nav.apply')}</Link></li></ul>
            </nav>
            <p className="f-reg">USDOT {COMPANY.usdot}<br />MC {COMPANY.mc}</p>
          </div>
          <small>{t('footer.rights', { year: new Date().getFullYear(), company: COMPANY.name })}</small>
        </div>
      </footer>
    </>
  )
}
