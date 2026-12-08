import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations.js'
import {
  LANG_STORAGE_KEY,
  detectInitialLanguage,
  formatMessage,
  getByPath,
  normalizeLangTag,
} from './detect.js'

function getBrowserLanguages() {
  if (typeof navigator === 'undefined') return []
  const list = Array.isArray(navigator.languages) ? [...navigator.languages] : []
  if (navigator.language) list.push(navigator.language)
  return list
}

function readSavedLanguage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(LANG_STORAGE_KEY) : null
  } catch {
    return null
  }
}

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() =>
    detectInitialLanguage(readSavedLanguage(), getBrowserLanguages()),
  )

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
  }, [lang])

  const setLang = useCallback((nextLang) => {
    const normalized = normalizeLangTag(nextLang)
    if (!normalized) return
    setLangState(normalized)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, normalized)
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }, [])

  const t = useCallback(
    (path, vars) => {
      const dict = translations[lang] ?? translations.en
      let val = getByPath(dict, path)
      if (val === undefined) val = getByPath(translations.en, path)
      return formatMessage(val, vars)
    },
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within an I18nProvider')
  return ctx
}
