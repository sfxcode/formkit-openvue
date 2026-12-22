import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { applyLocale, openVueLocales, watchAppLocale } from '../src/runtime/localeSync'

const defaults = { today: 'Today', clear: 'Clear', firstDayOfWeek: 0 }

function targets() {
  return {
    formkit: {
      setLocale: vi.fn(),
    },
    openvueConfig: {
      locale: { ...defaults } as Record<string, any>,
    },
  }
}

describe('app language drives FormKit and OpenVue', () => {
  it('applies the locale to FormKit and OpenVue', () => {
    const t = targets()
    applyLocale('de', t, defaults)
    expect(t.formkit.setLocale).toHaveBeenCalledWith('de')
    expect(t.openvueConfig.locale.today).toBe('Heute')
    expect(t.openvueConfig.locale.firstDayOfWeek).toBe(1)
  })

  it('follows the vue-i18n locale: change it and all three languages switch', async () => {
    const t = targets()
    const i18n = {
      locale: ref('en'),
    }
    watchAppLocale(i18n, t)
    expect(t.formkit.setLocale).toHaveBeenLastCalledWith('en')
    expect(t.openvueConfig.locale.today).toBe('Today')

    i18n.locale.value = 'fr'
    await nextTick()
    expect(t.formkit.setLocale).toHaveBeenLastCalledWith('fr')
    expect(t.openvueConfig.locale.today).toBe(openVueLocales.fr!.today)
    expect(t.openvueConfig.locale.today).toBe('Aujourd\'hui')

    i18n.locale.value = 'de'
    await nextTick()
    expect(t.formkit.setLocale).toHaveBeenLastCalledWith('de')
    expect(t.openvueConfig.locale.clear).toBe('Leeren')
  })

  it('goes back to the OpenVue defaults for English or a locale without a preset', async () => {
    const t = targets()
    const i18n = {
      locale: ref('de'),
    }
    watchAppLocale(i18n, t)
    expect(t.openvueConfig.locale.today).toBe('Heute')
    i18n.locale.value = 'en'
    await nextTick()
    expect(t.openvueConfig.locale).toEqual(defaults)
    i18n.locale.value = 'xx'
    await nextTick()
    expect(t.openvueConfig.locale).toEqual(defaults)
  })

  it('takes extra presets and survives missing parts', async () => {
    const t = {
      ...targets(),
      openvueLocales: {
        it: { today: 'Oggi' },
      },
    }
    const i18n = {
      locale: ref('it'),
    }
    watchAppLocale(i18n, t)
    expect(t.openvueConfig.locale.today).toBe('Oggi')
    expect(() => watchAppLocale(undefined, t)).not.toThrow()
    expect(() => applyLocale('de', {})).not.toThrow()
  })

  it('uses the language preset for regional codes', () => {
    const t = targets()
    applyLocale('de-DE', t, defaults)
    expect(t.openvueConfig.locale.today).toBe('Heute')
    applyLocale('fr-CA', t, defaults)
    expect(t.openvueConfig.locale.today).toBe('Aujourd\'hui')
    expect(t.openvueConfig.locale.monthNamesShort[0]).toBe('janv.')
    expect(t.openvueConfig.locale.monthNamesShort[1]).toBe('févr.')
  })

  it('openvueLocales override the built-in presets', () => {
    const t = {
      ...targets(),
      openvueLocales: {
        de: { today: 'Jetzt' },
      },
    }
    applyLocale('de', t, defaults)
    expect(t.openvueConfig.locale.today).toBe('Jetzt')
  })

  it('follows a real vue-i18n global composer', async () => {
    const t = targets()
    const i18n = createI18n({
      legacy: false,
      locale: 'en',
      messages: { en: {}, fr: {} },
    })
    const scope = effectScope()
    scope.run(() => watchAppLocale(i18n.global, {
      ...t,
      registeredLocales: ['en', 'de', 'fr'],
    }))
    i18n.global.locale.value = 'fr-CA'
    await nextTick()
    expect(t.formkit.setLocale).toHaveBeenLastCalledWith('fr-CA')
    expect(t.openvueConfig.locale.today).toBe('Aujourd\'hui')
    scope.stop()
    i18n.global.locale.value = 'de'
    await nextTick()
    expect(t.openvueConfig.locale.today).toBe('Aujourd\'hui')
  })

  it('warns once in dev about a locale FormKit does not have, not for regional codes of a known one', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const t = {
      ...targets(),
      registeredLocales: ['en', 'de'],
    }
    applyLocale('xy', t)
    applyLocale('xy', t)
    applyLocale('de-AT', t)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]![0]).toContain('"xy"')
    warn.mockRestore()
  })
})
