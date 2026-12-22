export default defineNuxtConfig({
  modules: [
    '../src/module',
  ],

  css: ['~/assets/css/playground.css'],

  vite: {
    plugins: [
      {
        // Nuxt 4.7 (@nuxt/vite-builder) still sets the deprecated `css.devSourcemap`, which makes Vite 8
        // warn on every dev start and build. Move the value to `dev.sourcemap.css`; remove once Nuxt does.
        name: 'playground:css-devsourcemap',
        enforce: 'post',
        config(config: any) {
          if (config.css?.devSourcemap === undefined)
            return
          const css = Boolean(config.css.devSourcemap)
          delete config.css.devSourcemap
          const current = typeof config.dev?.sourcemap === 'object'
            ? config.dev.sourcemap
            : {}
          config.dev = {
            ...config.dev,
            sourcemap: { js: true, ...current, css },
          }
        },
      },
    ],
  },

  compatibilityDate: '2026-01-08',

  // No formkit.config.ts: everything the playground needs is a module option.
  formkitOpenVue: {
    locales: ['de', 'en', 'fr'],
    locale: 'en',
    inputs: { counter: '~/formkit/counter' },
    plugins: ['~/formkit/trimPlugin'],
  },
})
