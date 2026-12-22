import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // the SSR fixture builds the playground, which takes a while
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
})
