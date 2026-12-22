import type { FormKitOpenVueOptions } from '../src'
import { FormKit } from '@formkit/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { FormKitOpenVue } from '../src'
import { resetDiagnostics, warnInvalidColumns } from '../src/utils/diagnostics'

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

  it('warns about invalid columns', () => {
    warnInvalidColumns(5, 'FormKitDataEdit')
    warnInvalidColumns(5, 'FormKitDataEdit')
    warnInvalidColumns(2, 'FormKitDataEdit')
    expect(messages()).toHaveLength(1)
  })

  it('is silent when diagnostics is false', async () => {
    await mountWith('formDoesNotExist', { diagnostics: false, autoanimate: 1 } as any)
    warnInvalidColumns(5, 'FormKitDataEdit')
    expect(messages()).toHaveLength(0)
  })
})
