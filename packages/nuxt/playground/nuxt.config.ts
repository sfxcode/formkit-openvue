import Aura from '@openvue/themes/aura'

export default defineNuxtConfig({
  modules: [
    '@openvue/nuxt-module',
    '../src/module',
  ],

  compatibilityDate: '2026-01-08',

  // OpenVue (the config key of `@openvue/nuxt-module` is still `primevue`).
  // The theme is a `preset`; the components the FormKit inputs render are registered by
  // formkit-openvue itself, so they are excluded here (no "already registered" warnings).
  primevue: {
    autoImport: false,
    options: {
      theme: {
        preset: Aura,
        options: { darkModeSelector: '.p-dark' },
      },
    },
    components: {
      exclude: [
        'AutoComplete',
        'CascadeSelect',
        'Checkbox',
        'Chip',
        'ColorPicker',
        'DatePicker',
        'InputMask',
        'InputNumber',
        'InputOtp',
        'InputText',
        'Knob',
        'Listbox',
        'MultiSelect',
        'Password',
        'RadioButton',
        'Rating',
        'Select',
        'SelectButton',
        'Slider',
        'Textarea',
        'ToggleButton',
        'ToggleSwitch',
        'TreeSelect',
        'Button',
      ],
    },
  },

  // No formkit.config.ts: everything the playground needs is a module option.
  formkitOpenVue: {
    locales: ['de', 'en', 'fr'],
    locale: 'en',
    inputs: { counter: '~/formkit/counter' },
    plugins: ['~/formkit/trimPlugin'],
  },
})
