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

  it('renders the custom input from the `inputs` option', async () => {
    expect(await $fetch<string>('/')).toContain('data-type="counter"')
  })

  it('applies the custom plugin from the `plugins` option (trim)', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('value="Ada"')
    expect(html).not.toContain('value="  Ada  "')
  })

  it('uses the configured locale (fr)', async () => {
    expect(await $fetch<string>('/')).toContain('Valider')
  })

  it('formats outputs in the configured locale (fr: EUR, decimal comma)', async () => {
    const html = await $fetch<string>('/')
    expect(html).toMatch(/1\s234,50\s€/)
    expect(html).not.toContain('$1,234.50')
  })

  it('generates the same input ids on every request', async () => {
    const ids = (html: string) => [
      ...html.matchAll(/\bid="(input_\d+)"/g),
    ].map(match => match[1])
    const first = ids(await $fetch<string>('/'))
    const second = ids(await $fetch<string>('/'))
    expect(first.length).toBeGreaterThan(0)
    expect(second).toEqual(first)
  })
})
