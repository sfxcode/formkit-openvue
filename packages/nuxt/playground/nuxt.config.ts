export default defineNuxtConfig({
  modules: [
    '../src/module',
  ],

  css: ['~/assets/css/playground.css'],

  compatibilityDate: '2026-01-08',

  // No formkit.config.ts: everything the playground needs is a module option.
  formkitOpenVue: {
    locales: ['de', 'en', 'fr'],
    locale: 'en',
    inputs: { counter: '~/formkit/counter' },
    plugins: ['~/formkit/trimPlugin'],
  },
})
