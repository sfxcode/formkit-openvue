import { useI18n } from 'vue-i18n'

// The app's own texts, next to the ones the module's i18n instance already has (FormKit and OpenVue follow the same locale)
const messages = {
  en: {
    appearance: 'Appearance',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    features: 'Module features',
    dataEdit: 'FormKit DataEdit',
    title: 'FormKit DataEdit with OpenVue inputs',
    save: 'Save',
    submit: 'Submit',
  },
  de: {
    appearance: 'Darstellung',
    language: 'Sprache',
    light: 'Hell',
    dark: 'Dunkel',
    system: 'System',
    features: 'Modul-Funktionen',
    dataEdit: 'FormKit DataEdit',
    title: 'FormKit DataEdit mit OpenVue-Eingaben',
    save: 'Speichern',
    submit: 'Absenden',
  },
  fr: {
    appearance: 'Apparence',
    language: 'Langue',
    light: 'Clair',
    dark: 'Sombre',
    system: 'Système',
    features: 'Fonctions du module',
    dataEdit: 'FormKit DataEdit',
    title: 'FormKit DataEdit avec les champs OpenVue',
    save: 'Enregistrer',
    submit: 'Valider',
  },
}

export function useAppMessages() {
  const i18n = useI18n()
  for (const [locale, app] of Object.entries(messages))
    i18n.mergeLocaleMessage(locale, { app })
  return i18n
}
