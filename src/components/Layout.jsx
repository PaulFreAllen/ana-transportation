import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { COMPANY } from '../config.js'

const dev = import.meta.env.DEV
export const shown = (v, hint) => v || (dev ? hint : null)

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
  const links = [['/', 'Home'], ['/about', 'About'], ['/drivers', 'Drivers'], ['/owner-operators', 'Owner-Operators'], ['/contact', 'Contact']]
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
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
