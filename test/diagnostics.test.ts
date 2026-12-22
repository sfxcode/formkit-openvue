import type { FormKitOpenVueOptions } from '../src'
import { FormKit } from '@formkit/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { FormKitOpenVue } from '../src'
import { isDev, resetDiagnostics } from '../src/utils/diagnostics'

async function mountWith(type: string, options?: FormKitOpenVueOptions) {
  const app = createApp(defineComponent({
    render: () => h(FormKit as any, { type }),
  }))
  app.config.errorHandler = () => {} // FormKit itself throws for unknown types
  app.use(FormKitOpenVue, options)
  const el = document.createElement('div')
  app.mount(el)
  await nextTick()
  return app
}

describe('diagnostics', () => {
  let warn: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    resetDiagnostics()
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => warn.mockRestore())

  const messages = () => warn.mock.calls.map((c: unknown[]) => String(c[0])).filter((m: string) => m.startsWith('[formkit-openvue]'))

  it('warns once about an unregistered input type', async () => {
    await mountWith('formDoesNotExist')
    await mountWith('formDoesNotExist')
    const found = messages().filter((m: string) => m.includes('formDoesNotExist'))
    expect(found).toHaveLength(1)
  })

  it('does not warn for registered types', async () => {
    await mountWith('formInputText')
    expect(messages()).toHaveLength(0)
  })

  it('warns about unknown options', () => {
    createApp({
      render: () => null,
    }).use(FormKitOpenVue, { autoanimate: false } as any)
    expect(messages().some((m: string) => m.includes('"autoanimate"'))).toBe(true)
  })

  it('warns that node config belongs under config', () => {
    createApp({
      render: () => null,
    }).use(FormKitOpenVue, {
      rootClasses: () => ({}),
    } as any)
    expect(messages().some((m: string) => m.includes('"rootClasses"'))).toBe(true)
  })

  it('accepts the FormKit alias and schemaAlias options', () => {
    createApp({
      render: () => null,
    }).use(FormKitOpenVue, { alias: 'Fk', schemaAlias: 'FkSchema' } as any)
    expect(messages()).toHaveLength(0)
  })

  it('warns once per key when top-level options are nested in config', () => {
    const options = {
      config: {
        rules: {},
        messages: {},
        rootClasses: () => ({}),
      },
    } as any
    createApp({
      render: () => null,
    }).use(FormKitOpenVue, options)
    createApp({
      render: () => null,
    }).use(FormKitOpenVue, options)
    const found = messages().filter((m: string) => m.includes('inside `config`'))
    expect(found).toHaveLength(2)
    expect(found.some((m: string) => m.includes('"rules"') && m.includes('top-level `rules`'))).toBe(true)
    expect(found.some((m: string) => m.includes('"messages"'))).toBe(true)
  })

  it('does not throw and disables diagnostics when process is undefined', () => {
    vi.stubGlobal('process', undefined)
    try {
      expect(isDev()).toBe(false)
      expect(() => createApp({
        render: () => null,
      }).use(FormKitOpenVue, { autoanimate: 1 } as any)).not.toThrow()
    }
    finally {
      vi.unstubAllGlobals()
    }
    expect(isDev()).toBe(true)
  })

  it('is silent when diagnostics is false', async () => {
    await mountWith('formDoesNotExist', { diagnostics: false, autoanimate: 1 } as any)
    expect(messages()).toHaveLength(0)
  })

  it('does not warn about locale or iconLoader inside config (FormKit reads them there)', async () => {
    await mountWith('formInputText', {
      config: {
        locale: 'de',
        iconLoader: () => '',
      },
    } as any)
    expect(messages().some((m: string) => m.includes('passed inside'))).toBe(false)
  })
})
