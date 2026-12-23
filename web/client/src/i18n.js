import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import zh from './locales/zh.json'
import { appBridge } from './plugins/appBridge'

export const SUPPORT_LOCALES = ['en', 'zh']
const DEFAULT_LOCALE = 'en'
const LOCALE_KEY = 'app_locale'

// Browsers can block storage inside the Shopify admin iframe (e.g. incognito), which makes any
// access throw. It only remembers a preference here, so the app must work without it.
function readStoredLocale() {
  try {
    return localStorage.getItem(LOCALE_KEY)
  } catch {
    return null
  }
}

function storeLocale(locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale)
  } catch {
    // Storage is blocked, the locale stays in the URL
  }
}

/**
 * The first supported locale out of: saved preference, Shopify admin language, default
 * @returns {string}
 */
export function getPreferredLocale() {
  const candidates = [readStoredLocale(), appBridge?.config?.locale]
  for (const candidate of candidates) {
    const language = candidate?.split('-')[0]
    if (SUPPORT_LOCALES.includes(language)) return language
  }
  return DEFAULT_LOCALE
}

export function setupI18n(options) {
  const i18n = createI18n(options)
  setI18nLanguage(i18n, options.locale)
  return i18n
}

/**
 * @param {import("vue-i18n").I18n<any, any, any, string, true> | import("vue-i18n").I18n<any, any, any, string, false>} i18n
 * @param {string} locale
 */
export function setI18nLanguage(i18n, locale) {
  if (typeof i18n.global.locale === 'object') {
    i18n.global.locale.value = locale
  } else {
    i18n.global.locale = locale
  }
  storeLocale(locale)
  document.querySelector('html').setAttribute('lang', locale)
}

/**
 * @param {import("vue-i18n").I18n<any, any, any, string, true> | import("vue-i18n").I18n<any, any, any, string, false>} i18n
 * @param {string} locale
 */
export async function loadLocaleMessages(i18n, locale) {
  // load locale messages with dynamic import
  const messages = await import(
    /* webpackChunkName: "locale-[request]" */ `./locales/${locale}.json`
  )

  // set locale and locale message
  i18n.global.setLocaleMessage(locale, messages.default)

  return await nextTick()
}

export const i18n = setupI18n({
  locale: getPreferredLocale(),
  messages: {
    en, // Remove line for lazy loading
    zh
  },
  fallbackLocale: DEFAULT_LOCALE,
  legacy: false
})
