import { fileURLToPath } from 'node:url'
import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

// Builds the playground (no formkit.config.ts) and renders its page on the server.
describe('ssr without a formkit.config.ts', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../playground', import.meta.url)),
    server: true,
    build: true,
  })

  it('renders inputs and outputs', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('data-type="formInputText"')
    expect(html).toContain('data-type="formOutputText"')
    expect(html).toContain('data-type="formRepeater"')
    expect(html).toContain('Ada')
  })
})
