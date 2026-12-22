import { getNode } from '@formkit/core'
import { defaultConfig, FormKit } from '@formkit/vue'
import OpenVue from 'openvue/config'
import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { createOpenVueFormKitConfig, formInputs, FormKitOpenVue, formOutputs } from '../src'

function setup(options?: Parameters<typeof createOpenVueFormKitConfig>[0]) {
  const app = createApp({
    render: () => null,
  })
  app.use(FormKitOpenVue, options)
  return app
}

describe('createOpenVueFormKitConfig', () => {
  it('returns inputs, outputs, plugins and locales', () => {
    const config = createOpenVueFormKitConfig()
    expect(Object.keys(config.inputs!)).toEqual(expect.arrayContaining([
      ...Object.keys(formInputs),
      ...Object.keys(formOutputs),
    ]))
    expect(config.plugins!.length).toBeGreaterThanOrEqual(3)
    expect(Object.keys(config.locales!)).toEqual(expect.arrayContaining(['de', 'en']))
    expect(config.locale).toBe('en')
  })

  it('ignores empty locale entries instead of throwing', () => {
    const config = createOpenVueFormKitConfig({
      locales: { de: undefined, fr: null } as any,
    })
    expect(Object.keys(config.locales!)).toEqual(expect.arrayContaining(['de', 'en']))
    expect(config.locales).not.toHaveProperty('fr')
    expect((config.locales!.de as any).validation).toBeTruthy()
  })

  it('deep-merges user locales over the built-in locales', () => {
    const fr = {
      ui: { submit: 'Envoyer' },
    }
    const config = createOpenVueFormKitConfig({
      locales: {
        en: {
          validation: { required: 'x' },
        },
        fr,
      } as any,
    })
    const en = config.locales!.en as any
    expect(en.validation.required).toBe('x')
    expect(en.validation.email).toBeDefined()
    expect(en.ui.add).toBeDefined()
    expect(config.locales!.de).toBeDefined()
    expect(config.locales!.fr).toEqual(fr)
  })

  it('merges user values over defaults', () => {
    const custom = { type: 'input' as const, schema: [] }
    const userPlugin = () => {}
    const base = createOpenVueFormKitConfig()
    const config = createOpenVueFormKitConfig({
      locale: 'de',
      inputs: { custom: custom as never, formInputText: custom as never },
      plugins: [userPlugin],
      rules: {
        mine: () => true,
      },
      autoAnimate: false,
    })
    expect(config.locale).toBe('de')
    expect(config.inputs!.custom).toBe(custom)
    expect(config.inputs!.formInputText).toBe(custom)
    expect(config.inputs!.formSelect).toBe((formInputs as any).formSelect)
    expect(config.plugins!.at(-1)).toBe(userPlugin)
    expect(config.plugins!.length).toBe(base.plugins!.length)
    expect(config.rules!.mine).toBeTypeOf('function')
  })

  it('forwards FormKit node config unchanged', () => {
    const rootClasses = () => ({})
    const config = createOpenVueFormKitConfig({
      config: { rootClasses, validationVisibility: 'live' },
    })
    expect(config.config).toEqual({ rootClasses, validationVisibility: 'live' })
    expect(config.rootClasses).toBeUndefined()
    const resolved = defaultConfig(config)
    expect(resolved.config!.rootClasses).toBe(rootClasses)
    expect(resolved.config!.validationVisibility).toBe('live')
  })
})

describe('formKitOpenVue plugin', () => {
  it('registers all inputs and outputs and user inputs', async () => {
    const names = [
      ...Object.keys(formInputs),
      ...Object.keys(formOutputs),
      'extra',
    ]
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({
      render: () => h('div', names.map(name => h(FormKit as any, {
        type: name,
        id: `n-${name}`,
        name,
      }))),
    })
    app.use(FormKitOpenVue, {
      inputs: {
        extra: { type: 'input', schema: [] } as never,
      },
    })
    app.use(OpenVue)
    app.use(createI18n({
      legacy: false,
      locale: 'en',
      missingWarn: false,
      fallbackWarn: false,
    }))
    app.component('Button', defineComponent({
      render: () => null,
    }))
    app.mount(el)
    await nextTick()
    for (const name of names) {
      const node = getNode(`n-${name}`)
      expect(node, name).toBeTruthy()
      expect(node!.props.type).toBe(name)
      expect(node!.props.definition, name).toBeTruthy()
    }
    app.unmount()
    el.remove()
  })

  it('is installable without options', () => {
    expect(() => setup()).not.toThrow()
  })
})
