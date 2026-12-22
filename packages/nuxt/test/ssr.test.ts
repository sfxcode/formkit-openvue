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

  // the playground's `locale` option is `en`; the other languages are covered by the locale and i18n unit tests
  it('uses the configured locale (en): app texts and OpenVue buttons', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('Submit')
    expect(html).not.toContain('Valider')
    // the toolbar and the form submit are OpenVue buttons
    expect(html).toContain('p-togglebutton')
    expect(html).toMatch(/p-button-label[^>]*>Submit</)
    // the counter input is an OpenVue Button too
    expect(html).toMatch(/p-button p-component[^>]*aria-label="Count: 0"/)
  })

  it('formats outputs in the configured locale (en: USD)', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('$1,234.50')
    expect(html).not.toMatch(/1\s234,50\s€/)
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

  it('renders the output, columns and anchor sections', async () => {
    const html = await $fetch<string>('/')
    for (const type of ['formOutputNumber', 'formOutputBoolean', 'formOutputList'])
      expect(html).toContain(`data-type="${type}"`)
    expect(html).toContain('p-formkit-columns-2')
    expect(html).toContain('p-formkit-columns-3')
    expect(html).toContain('Yes')
    expect(html).toContain('87.50%')
    for (const id of ['data-edit', 'outputs', 'extend'])
      expect(html).toContain(`id="${id}"`)
  })

  it('resolves the OpenVue components the page uses (no unresolved tags)', async () => {
    const html = await $fetch<string>('/')
    for (const cls of ['p-card', 'p-tag', 'p-selectbutton'])
      expect(html).toContain(cls)
    // an unresolved component is rendered as its raw tag (`<fieldset>` is a real element, OpenVue's Fieldset renders one)
    expect(html).not.toMatch(/<(card|tag|message|divider|selectbutton)[\s>]/i)
  })

  it('translates the DataEdit buttons (en)', async () => {
    const html = await $fetch<string>('/')
    expect(html).toMatch(/p-button-label[^>]*>Save</)
    expect(html).not.toContain('Enregistrer')
  })
})
