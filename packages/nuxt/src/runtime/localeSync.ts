import { unref, watch } from 'vue'

/** The OpenVue (PrimeVue style) locale strings the inputs show: calendar, password hints, empty messages, ... */
export type OpenVueLocale = Record<string, any>

const monthsDe = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
]
const monthsFr = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
]

/**
 * OpenVue ships English only. These presets translate what the FormKit inputs show;
 * a locale without a preset keeps the OpenVue defaults (English).
 */
export const openVueLocales: Record<string, OpenVueLocale> = {
  de: {
    dayNames: [
      'Sonntag',
      'Montag',
      'Dienstag',
      'Mittwoch',
      'Donnerstag',
      'Freitag',
      'Samstag',
    ],
    dayNamesShort: [
      'So',
      'Mo',
      'Di',
      'Mi',
      'Do',
      'Fr',
      'Sa',
    ],
    dayNamesMin: [
      'So',
      'Mo',
      'Di',
      'Mi',
      'Do',
      'Fr',
      'Sa',
    ],
    monthNames: monthsDe,
    monthNamesShort: monthsDe.map(m => m.slice(0, 3)),
    firstDayOfWeek: 1,
    dateFormat: 'dd.mm.yy',
    today: 'Heute',
    clear: 'Leeren',
    apply: 'Anwenden',
    cancel: 'Abbrechen',
    weak: 'Schwach',
    medium: 'Mittel',
    strong: 'Stark',
    passwordPrompt: 'Passwort eingeben',
    emptyFilterMessage: 'Keine Treffer',
    emptyMessage: 'Keine Einträge',
    searchMessage: '{0} Ergebnisse verfügbar',
    selectionMessage: '{0} Einträge ausgewählt',
    emptySelectionMessage: 'Keine Auswahl',
    emptySearchMessage: 'Keine Ergebnisse',
  },
  fr: {
    dayNames: [
      'dimanche',
      'lundi',
      'mardi',
      'mercredi',
      'jeudi',
      'vendredi',
      'samedi',
    ],
    dayNamesShort: [
      'dim',
      'lun',
      'mar',
      'mer',
      'jeu',
      'ven',
      'sam',
    ],
    dayNamesMin: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    monthNames: monthsFr,
    monthNamesShort: [
      'janv.',
      'févr.',
      'mars',
      'avr.',
      'mai',
      'juin',
      'juil.',
      'août',
      'sept.',
      'oct.',
      'nov.',
      'déc.',
    ],
    firstDayOfWeek: 1,
    dateFormat: 'dd/mm/yy',
    today: 'Aujourd\'hui',
    clear: 'Effacer',
    apply: 'Appliquer',
    cancel: 'Annuler',
    weak: 'Faible',
    medium: 'Moyen',
    strong: 'Fort',
    passwordPrompt: 'Saisissez un mot de passe',
    emptyFilterMessage: 'Aucun résultat',
    emptyMessage: 'Aucune option disponible',
    searchMessage: '{0} résultats disponibles',
    selectionMessage: '{0} éléments sélectionnés',
    emptySelectionMessage: 'Aucune sélection',
    emptySearchMessage: 'Aucun résultat',
  },
}

/** Everything the app's language has to reach. All parts are optional: a missing one is skipped. */
export interface LocaleTargets {
  /** `app.config.globalProperties.$formkit` */
  formkit?: { setLocale?: (locale: string) => void }
  /** `app.config.globalProperties.$primevue.config` (reactive in OpenVue) */
  openvueConfig?: { locale?: OpenVueLocale }
  /** Extra OpenVue presets (or overrides) by locale code, on top of the built-in ones */
  openvueLocales?: Record<string, OpenVueLocale>
  /** Names of the locales FormKit has registered: a dev warning tells when the app locale is not one of them */
  registeredLocales?: string[]
}

const warned = new Set<string>()

function warnUnregistered(locale: string, registered?: string[]) {
  // eslint-disable-next-line node/prefer-global/process -- replaced at build time, there is no `process` in the browser
  if (!registered || process.env.NODE_ENV === 'production' || warned.has(locale))
    return
  if (registered.includes(locale) || registered.includes(locale.split('-')[0]!))
    return
  warned.add(locale)
  console.warn(`[formkit-openvue] The app locale "${locale}" is not a registered FormKit locale (registered: ${registered.join(', ')}): FormKit keeps its messages in the previous language. Add it to the \`locales\` module option (or to your formkit.config).`)
}

/**
 * Make one locale the language of FormKit (messages) and OpenVue (calendar, hints).
 * The app's own language is the vue-i18n locale this is called for: see `watchAppLocale`.
 */
export function applyLocale(locale: string, targets: LocaleTargets, base?: OpenVueLocale): void {
  warnUnregistered(locale, targets.registeredLocales)
  targets.formkit?.setLocale?.(locale)
  const config = targets.openvueConfig
  if (config) {
    const presets = {
      ...openVueLocales,
      ...targets.openvueLocales,
    }
    // a locale without a preset (and `en`) restores the OpenVue defaults
    config.locale = {
      ...base,
      ...(presets[locale] ?? presets[locale.split('-')[0]!]),
    }
  }
}

/**
 * Follow the app's vue-i18n locale (`@nuxtjs/i18n` or the fallback instance): whenever it changes,
 * FormKit and OpenVue switch to the same language. Returns the stop handle.
 */
export function watchAppLocale(i18n: { locale: any } | undefined, targets: LocaleTargets) {
  if (!i18n)
    return () => {}
  const base = targets.openvueConfig?.locale
    ? { ...targets.openvueConfig.locale }
    : undefined
  return watch(
    () => String(unref(i18n.locale)),
    locale => applyLocale(locale, targets, base),
    { immediate: true },
  )
}
