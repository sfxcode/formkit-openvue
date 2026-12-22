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

/**
 * The vue-i18n instance the output inputs (`formOutputText`, `formOutputNumber`, ...) need when the app has none
 * (`@nuxtjs/i18n` or its own). Carries the named number and date formats the outputs use.
 */
export function createFallbackI18n(locale = 'en') {
  return createI18n({
    locale,
    fallbackLocale: 'en',
    legacy: false,
    messages: {
      en: {
        formkit: {
          form: { true: 'Yes', false: 'No' },
        },
      },
      de: {
        formkit: {
          form: { true: 'Ja', false: 'Nein' },
        },
      },
    },
    numberFormats: {
      en: formats('USD'),
      de: formats('EUR'),
    } as any,
    datetimeFormats: { en: dates, de: dates } as any,
  })
}
