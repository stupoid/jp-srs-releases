import { locales } from './words.mjs?build=5d58f2d20d2e'

export function language(value) {
  try {
    if (value) localStorage.setItem('jp-srs-language', value)
    const saved = localStorage.getItem('jp-srs-language')
    if (locales.includes(saved)) return saved
  } catch {
    // The session can still display the selected locale.
  }
  return value ?? 'en'
}
