export const LANG_STORAGE_KEY = 'ana-lang'
const SUPPORTED_CODES = new Set(['en', 'uz', 'ru', 'tg'])

export function normalizeLangTag(tag) {
  if (typeof tag !== 'string') return null
  const base = tag.trim().toLowerCase().split(/[-_]/)[0]
  return SUPPORTED_CODES.has(base) ? base : null
}

/**
 * Resolve initial language by priority:
 * 1. Saved manual selection in localStorage
 * 2. Device / browser preferred languages (navigator.languages -> navigator.language)
 * 3. English fallback ('en')
 */
export function detectInitialLanguage(savedLang, browserLanguages) {
  const saved = normalizeLangTag(savedLang)
  if (saved) return saved

  const list = Array.isArray(browserLanguages) ? browserLanguages : [browserLanguages]
  for (const tag of list) {
    const match = normalizeLangTag(tag)
    if (match) return match
  }

  return 'en'
}

export function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj)
}

export function formatMessage(template, vars) {
  if (typeof template !== 'string' || !vars) return template
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`))
}
