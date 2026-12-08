import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nContext.jsx'
import { SUPPORTED_LANGUAGES } from '../i18n/translations.js'

const SHORT_CODES = {
  en: 'EN',
  uz: 'UZ',
  ru: 'RU',
  tg: 'TJ',
}

export default function LanguagePopover() {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const btnRef = useRef(null)

  const current = SUPPORTED_LANGUAGES.find(l => l.code === lang) || SUPPORTED_LANGUAGES[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function selectLanguage(code) {
    setLang(code)
    setOpen(false)
    btnRef.current?.focus()
  }

  return (
    <div className="lang-wrap" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className={'lang-btn' + (open ? ' open' : '')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="lang-menu"
        aria-label={`${t('nav.langLabel')}: ${current.label}`}
        onClick={() => setOpen(prev => !prev)}
      >
        <svg className="lang-globe" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="lang-code">{SHORT_CODES[lang] || 'EN'}</span>
        <svg className="lang-chev" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        id="lang-menu"
        className={'lang-popover' + (open ? ' open' : '')}
        role="menu"
        aria-label={t('nav.langLabel')}
        hidden={!open}
      >
        <div className="lang-grid">
          {SUPPORTED_LANGUAGES.map(({ code, label }) => {
            const active = code === lang
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={'lang-opt' + (active ? ' active' : '')}
                onClick={() => selectLanguage(code)}
              >
                <span className="lang-opt-name">{label}</span>
                <span className="lang-opt-tag">{SHORT_CODES[code]}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
