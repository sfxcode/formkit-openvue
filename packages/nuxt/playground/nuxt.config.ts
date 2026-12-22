export default defineNuxtConfig({
  modules: [
    '@openvue/nuxt-module',
    '../src/module',
  ],

  compatibilityDate: '2026-01-08',

  // OpenVue (the config key of `@openvue/nuxt-module` is still `primevue`)
  primevue: {
    importTheme: { from: '@openvue/themes/aura' },
    options: {
      theme: {
        options: { darkModeSelector: '.p-dark' },
      },
    },
  },

  // No formkit.config.ts: everything the playground needs is a module option.
  formkitOpenVue: {
    locales: ['fr'],
    locale: 'fr',
    inputs: { counter: '~/formkit/counter' },
    plugins: ['~/formkit/trimPlugin'],
  },
})
