import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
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
})
