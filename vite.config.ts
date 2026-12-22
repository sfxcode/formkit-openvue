import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

export default defineConfig({
  plugins: [
    vue(),
  ],
  test: {
    // enable jest-like global test APIs
    globals: true,

    // the Nuxt module package has its own vitest setup (pnpm nuxt:test)
    exclude: [...configDefaults.exclude, 'packages/**'],

    // simulate DOM with happy-dom
    // (requires installing happy-dom as a peer dependency)
    environment: 'happy-dom',

    coverage: {
      exclude: ['dev/**', 'docs/**'],
    },
  },
})
