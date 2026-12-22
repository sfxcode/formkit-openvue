import { defineBuildConfig } from 'unbuild'

// `nuxt-module-build` supplies the module entry and the runtime directory; only externals are added here.
export default defineBuildConfig({
  externals: [
    '@sfxcode/formkit-openvue',
    '@formkit/vue',
    '@formkit/i18n',
    'vue-i18n',
  ],
})
