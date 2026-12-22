import { createI18n } from 'vue-i18n'

const decimal = { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 } as const
function formats(currency: string) {
  return {
    decimal,
    short: { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 },
    percent: { style: 'percent', minimumFractionDigits: 2, useGrouping: false },
    currency: {
      style: 'currency',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      currency,
    },
  } as const
}
const dates = {
  short: { year: 'numeric', month: '2-digit', day: '2-digit' },
  long: {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  },
  rangeYear: { year: 'numeric' },
  rangeMonth: { month: '2-digit' },
  rangeDay: { day: '2-digit' },
} as const

const yesNo: Record<string, { true: string, false: string }> = {
  en: { true: 'Yes', false: 'No' },
  de: { true: 'Ja', false: 'Nein' },
  fr: { true: 'Oui', false: 'Non' },
}

// Currency by language, or by region for a regional code (`en-GB`); the default is the euro.
const currencyByLanguage: Record<string, string> = {
  en: 'USD',
  ja: 'JPY',
  zh: 'CNY',
  ko: 'KRW',
  ru: 'RUB',
  pl: 'PLN',
  cs: 'CZK',
  sv: 'SEK',
  da: 'DKK',
  nb: 'NOK',
  tr: 'TRY',
  pt: 'EUR',
}
const currencyByRegion: Record<string, string> = {
  US: 'USD',
  GB: 'GBP',
  CA: 'CAD',
  AU: 'AUD',
  NZ: 'NZD',
  CH: 'CHF',
  BR: 'BRL',
  IN: 'INR',
  MX: 'MXN',
  JP: 'JPY',
  CN: 'CNY',
}

const baseLanguage = (locale: string) => locale.split('-')[0]!

function currencyFor(locale: string) {
  const region = locale.split('-')[1]?.toUpperCase()
  return (region && currencyByRegion[region]) || currencyByLanguage[baseLanguage(locale)] || 'EUR'
}

/**
 * The vue-i18n instance the output inputs (`formOutputText`, `formOutputNumber`, ...) need when the app has none
 * (`@nuxtjs/i18n` or its own). Carries the messages and the named number and date formats the outputs use, for
 * `en`, `de`, `fr`, the active locale and every locale in `locales`; a regional code (`fr-CA`) falls back to its language.
 */
export function createFallbackI18n(locale = 'en', locales: string[] = []) {
  const names = [
    ...new Set(['en', 'de', 'fr', locale, ...locales]),
  ]
  const messages: Record<string, any> = {}
  const numberFormats: Record<string, any> = {}
  const datetimeFormats: Record<string, any> = {}
  for (const name of names) {
    // a language without a translation of yes/no keeps the English one (fallback locale)
    const text = yesNo[name] ?? yesNo[baseLanguage(name)]
    if (text) {
      messages[name] = {
        formkit: { form: text },
      }
    }
    numberFormats[name] = formats(currencyFor(name))
    datetimeFormats[name] = dates
  }
  return createI18n({
    locale,
    fallbackLocale: 'en',
    fallbackWarn: false,
    missingWarn: false,
    legacy: false,
    messages,
    numberFormats,
    datetimeFormats,
  })
}
