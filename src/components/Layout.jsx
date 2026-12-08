import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { COMPANY } from '../config.js'

const dev = import.meta.env.DEV
export const shown = (v, hint) => v || (dev ? hint : null)

function Icon({ name }) {
  const p = {
    clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  }[name]
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function UtilityBar() {
  const items = [
    ['clock', shown(COMPANY.hours, 'Add hours in config.js'), null],
    ['mail', shown(COMPANY.email, 'Add email in config.js'), COMPANY.email ? `mailto:${COMPANY.email}` : null],
    ['phone', shown(COMPANY.phone, 'Add phone in config.js'), COMPANY.phone ? `tel:${COMPANY.phone.replace(/[^\d+]/g, '')}` : null],
  ].filter(i => i[1])
  if (!items.length) return null
  return (
    <div className="utility">
      <div className="wrap">
        {items.map(([n, t, href]) => (
          <span key={n}>
            <Icon name={n} />
            {href ? <a href={href}>{t}</a> : t}
          </span>
        ))}
      </div>
    </div>
  )
}

const logoSrc = `${import.meta.env.BASE_URL}logo.png`

export default function Layout() {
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
          entry.target.classList.add('in')
          io.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })
    targets.forEach((el, idx) => {
      el.classList.add('reveal')
      if (el.matches('.card, .path, .steps li')) {
        const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el)
        el.style.setProperty('--d', `${Math.min(siblingIndex, 5) * 75}ms`)
      } else if (idx === 0) {
        el.style.setProperty('--d', '0ms')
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
  const links = [['/', 'Home'], ['/about', 'About'], ['/drivers', 'Drivers'], ['/owner-operators', 'Owner-Operators'], ['/contact', 'Contact']]
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <UtilityBar />
      <header className="site-header">
        <div className="wrap bar">
          <Link to="/" className="brand" aria-label="ANA Transportation Inc. home"><img src={logoSrc} alt="ANA Transportation Inc." width="151" height="56" /></Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
          <nav id="nav" className={'main-nav' + (open ? ' open' : '')} aria-label="Main">
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}
            <button type="button" className="theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? '☀' : '☾'}</button>
            <Link to="/apply" className="btn btn-primary">Apply now <span aria-hidden="true">→</span></Link>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="f-row">
            <Link to="/" className="f-logo" aria-label="ANA Transportation Inc. home"><img src={logoSrc} alt="ANA Transportation Inc." width="129" height="48" /></Link>
            <nav className="f-nav" aria-label="Footer">
              <ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}<li><Link to="/apply">Apply</Link></li></ul>
            </nav>
            <p className="f-reg">USDOT {COMPANY.usdot}<br />MC {COMPANY.mc}</p>
          </div>
          <small>© {new Date().getFullYear()} {COMPANY.name} All rights reserved.</small>
        </div>
      </footer>
    </>
  )
}
