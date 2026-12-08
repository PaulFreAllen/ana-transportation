import test from 'node:test'
import assert from 'node:assert/strict'
import { translations, SUPPORTED_LANGUAGES } from '../src/i18n/translations.js'
import {
  detectInitialLanguage,
  formatMessage,
  normalizeLangTag,
} from '../src/i18n/detect.js'

function collectLeafPaths(obj, prefix = '') {
  const entries = []
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (Array.isArray(v)) {
      entries.push([path, `array(${v.length})`])
      v.forEach((item, idx) => {
        if (Array.isArray(item)) {
          item.forEach((sub, j) => entries.push([`${path}[${idx}][${j}]`, typeof sub]))
        }
      })
    } else if (v && typeof v === 'object') {
      entries.push(...collectLeafPaths(v, path))
    } else {
      entries.push([path, typeof v])
      assert.equal(typeof v, 'string', `Expected string at ${path}`)
      assert.ok(v.trim().length > 0, `Empty translation string at ${path}`)
    }
  }
  return entries
}

test('all four languages have complete, matching translation keys', () => {
  assert.deepEqual(
    SUPPORTED_LANGUAGES.map((l) => l.code),
    ['en', 'uz', 'ru', 'tg'],
  )

  const enLeaves = collectLeafPaths(translations.en)
  for (const code of ['uz', 'ru', 'tg']) {
    const langLeaves = collectLeafPaths(translations[code])
    assert.deepEqual(
      langLeaves,
      enLeaves,
      `Key structure mismatch for language "${code}"`,
    )
  }
})

test('detectInitialLanguage prioritizes saved selection, then browser language, then en fallback', () => {
  // 1. Saved manual selection wins over browser preference
  assert.equal(detectInitialLanguage('tg', ['ru-RU', 'en-US']), 'tg')
  assert.equal(detectInitialLanguage('uz', ['en-US']), 'uz')

  // 2. Regional browser codes resolve cleanly
  assert.equal(detectInitialLanguage(null, ['uz-UZ']), 'uz')
  assert.equal(detectInitialLanguage(null, ['uz-Latn-UZ']), 'uz')
  assert.equal(detectInitialLanguage(null, ['ru-RU']), 'ru')
  assert.equal(detectInitialLanguage(null, ['tg-TJ']), 'tg')
  assert.equal(detectInitialLanguage(null, ['en-GB']), 'en')

  // 3. First supported language in navigator.languages wins
  assert.equal(detectInitialLanguage(null, ['fr-FR', 'ru-RU', 'uz-UZ']), 'ru')

  // 4. Unsupported languages fall back to English
  assert.equal(detectInitialLanguage(null, ['fr-FR', 'de-DE']), 'en')
  assert.equal(detectInitialLanguage(null, []), 'en')

  // 5. Invalid saved value falls back to browser detection
  assert.equal(detectInitialLanguage('invalid', ['tg-TJ']), 'tg')
  assert.equal(normalizeLangTag('RU_ru'), 'ru')
})

test('formatMessage interpolates variables cleanly', () => {
  const out = formatMessage('{cpm} CPM {or} {share} of gross', {
    cpm: '$0.75',
    or: 'or',
    share: '32%',
  })
  assert.equal(out, '$0.75 CPM or 32% of gross')
})
