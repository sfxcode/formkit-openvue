import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { formKitConfigSource, splitLocales } from '../src/formkit-config-source'
import { publicComposables } from '../src/public-api'
import { createFallbackI18n } from '../src/runtime/i18n'
import { mergeFormKitConfig } from '../src/runtime/mergeConfig'
import { findUserFormKitConfig } from '../src/user-config'

describe('mergeFormKitConfig', () => {
  it('merges inputs and rules, the consumer wins', () => {
    const merged = mergeFormKitConfig({
      inputs: { a: 1, b: 1 },
      rules: { r: 1 },
    }, {
      inputs: { b: 2, c: 2 },
      rules: { s: 2 },
    })
    expect(merged.inputs).toEqual({ a: 1, b: 2, c: 2 })
    expect(merged.rules).toEqual({ r: 1, s: 2 })
  })

  it('appends plugins', () => {
    expect(mergeFormKitConfig({
      plugins: ['a'],
    }, {
      plugins: ['b'],
    }).plugins).toEqual(['a', 'b'])
  })

  it('merges locales per locale and section', () => {
    const merged = mergeFormKitConfig(
      {
        locales: {
          en: {
            ui: { add: 'Add', remove: 'Remove' },
            validation: { required: 'R' },
          },
        },
      },
      {
        locales: {
          en: {
            ui: { add: 'Plus' },
          },
          fr: {
            ui: { add: 'Ajouter' },
          },
        },
      },
    )
    expect(merged.locales.en).toEqual({
      ui: { add: 'Plus', remove: 'Remove' },
      validation: { required: 'R' },
    })
    expect(merged.locales.fr).toEqual({
      ui: { add: 'Ajouter' },
    })
  })

  it('skips undefined and null locale entries, they never wipe a locale', () => {
    const merged = mergeFormKitConfig(
      {
        locales: {
          en: {
            ui: { add: 'Add' },
          },
          de: {
            ui: { add: 'Neu' },
          },
        },
      },
      {
        locales: {
          en: undefined,
          de: null,
          fr: undefined,
          zh: {
            ui: { add: 'x' },
          },
        },
      },
    )
    expect(merged.locales).toEqual({
      en: {
        ui: { add: 'Add' },
      },
      de: {
        ui: { add: 'Neu' },
      },
      zh: {
        ui: { add: 'x' },
      },
    })
  })

  it('merges messages per locale and section', () => {
    const merged = mergeFormKitConfig(
      {
        messages: {
          en: {
            validation: { required: 'R', email: 'E' },
          },
        },
      },
      {
        messages: {
          en: {
            validation: { required: 'Req' },
          },
          de: undefined,
        },
      },
    )
    expect(merged.messages).toEqual({
      en: {
        validation: { required: 'Req', email: 'E' },
      },
    })
  })

  it('de-duplicates plugins by identity', () => {
    const shared = () => {}
    const own = () => {}
    expect(mergeFormKitConfig({
      plugins: [shared],
    }, {
      plugins: [shared, own],
    }).plugins).toEqual([shared, own])
  })

  it('warns about library-only options in a user config', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mergeFormKitConfig({}, { autoAnimate: false, diagnostics: true })
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })

  it('lets other options of the consumer replace ours and ignores undefined', () => {
    expect(mergeFormKitConfig({ locale: 'en' }, { locale: 'de', theme: undefined })).toEqual({ locale: 'de' })
  })
})

describe('findUserFormKitConfig', () => {
  it('finds the first existing extension', () => {
    expect(findUserFormKitConfig('/app', path => path.endsWith('formkit.config.ts'))).toBe('/app/formkit.config.ts')
  })

  it('returns undefined without a config', () => {
    expect(findUserFormKitConfig('/app', () => false)).toBeUndefined()
  })
})

describe('formKitConfigSource', () => {
  const base = { libraryPath: '/lib/index.js', mergePath: '/mod/mergeConfig.js' }

  it('is the library config alone without options', () => {
    const source = formKitConfigSource(base)
    expect(source).toContain('import { createOpenVueFormKitConfig } from "/lib/index.js"')
    expect(source).toContain('createOpenVueFormKitConfig({  }),\n  {},')
    expect(source).not.toContain('userConfig')
  })

  it('passes the options, own inputs and plugins and the user config', () => {
    const source = formKitConfigSource({
      ...base,
      userConfig: 'C:\\app\\formkit.config.ts',
      i18nPath: '/i18n.js',
      locales: ['en', 'de', 'fr'],
      locale: 'fr',
      autoAnimate: false,
      diagnostics: false,
      inputs: { counter: '/app/counter.ts' },
      plugins: ['/app/trim.ts'],
    })
    expect(source).toContain('import userConfig from "C:/app/formkit.config.ts"')
    expect(source).toContain('import ownInput0 from "/app/counter.ts"')
    expect(source).toContain('import ownPlugin0 from "/app/trim.ts"')
    expect(source).toContain('locale: "fr"')
    expect(source).toContain('autoAnimate: false')
    expect(source).toContain('diagnostics: false')
    expect(source).toContain('import { fr as ownLocale0 } from "/i18n.js"')
    expect(source).toContain('locales: { "fr": ownLocale0 }')
    expect(source).not.toContain('Object.fromEntries')
    expect(source).toContain('"counter": ownInput0')
    expect(source).toContain('typeof userConfig === \'function\'')
  })
})

describe('unknown locales', () => {
  it('splits the wanted names by what @formkit/i18n has', () => {
    expect(splitLocales(['fr', 'zh-CN', 'zh-TW', 'en'], ['fr', 'zh', 'zh-TW'])).toEqual({
      known: ['fr', 'zh-TW', 'en'],
      unknown: ['zh-CN'],
    })
  })

  it('lists every name once', () => {
    expect(splitLocales([
      'de',
      'fr',
      'fr',
      'zh-CN',
      'zh-CN',
      'de',
    ], ['fr'])).toEqual({
      known: ['de', 'fr'],
      unknown: ['zh-CN'],
    })
  })

  it('imports only the known names', () => {
    const { known } = splitLocales(['fr', 'zh-CN', 'zh-TW'], ['fr', 'zh', 'zh-TW'])
    const source = formKitConfigSource({
      libraryPath: '/lib/index.js',
      mergePath: '/mod/mergeConfig.js',
      i18nPath: '/i18n.js',
      locales: known,
    })
    expect(source).toContain('import { fr as ownLocale0, zhTW as ownLocale1 } from "/i18n.js"')
    expect(source).not.toContain('zhCN')
    expect(source).not.toContain('zh-CN')
  })
})

describe('createFallbackI18n formats', () => {
  const date = new Date(Date.UTC(2024, 2, 5, 12))
  it('fr: EUR, French dates, Oui/Non, without warnings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { global } = createFallbackI18n('fr')
    expect(global.n(1234.5, 'currency')).toMatch(/1\s234,50\s€/)
    expect(global.d(date, 'short')).toBe('05/03/2024')
    expect(global.t('formkit.form.true')).toBe('Oui')
    expect(global.t('formkit.form.false')).toBe('Non')
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('en-US and regional codes use the language and a sensible currency', () => {
    const us = createFallbackI18n('en-US').global
    expect(us.n(1234.5, 'currency')).toBe('$1,234.50')
    expect(us.d(date, 'short')).toBe('03/05/2024')
    expect(us.t('formkit.form.true')).toBe('Yes')
    expect(createFallbackI18n('fr-CA').global.t('formkit.form.false')).toBe('Non')
    expect(createFallbackI18n('en-GB').global.n(1, 'currency')).toContain('£')
  })

  it('registers extra locales', () => {
    expect(createFallbackI18n('en', ['it']).global.n(1234.5, 'currency')).toBeTypeOf('string')
    expect(createFallbackI18n('it', ['it']).global.n(1234.5, 'currency')).toMatch(/1\.?234,50\s€/)
  })
})

describe('createFallbackI18n', () => {
  it('uses the configured locale, en by default', () => {
    expect(createFallbackI18n('de').global.locale.value).toBe('de')
    expect(createFallbackI18n('fr').global.locale.value).toBe('fr')
    expect(createFallbackI18n().global.locale.value).toBe('en')
  })
})

describe('generated module', () => {
  it('evaluates to the merged config', async () => {
    // inside the package, so vite handles the imports of the generated file
    const dir = fileURLToPath(new URL('./.generated/', import.meta.url))
    mkdirSync(dir, { recursive: true })
    try {
      writeFileSync(join(dir, 'lib.mjs'), 'export const createOpenVueFormKitConfig = options => ({ plugins: [], locales: { en: { ui: { add: "Add" } } }, options })')
      writeFileSync(join(dir, 'user.mjs'), 'export default () => ({ locales: { en: undefined }, plugins: [] })')
      writeFileSync(join(dir, 'i18n.mjs'), 'export const fr = { ui: { add: "Ajouter" } }')
      writeFileSync(join(dir, 'config.mjs'), formKitConfigSource({
        libraryPath: join(dir, 'lib.mjs'),
        mergePath: fileURLToPath(new URL('../src/runtime/mergeConfig.ts', import.meta.url)),
        userConfig: join(dir, 'user.mjs'),
        i18nPath: join(dir, 'i18n.mjs'),
        locales: ['fr'],
        locale: 'fr',
      }))
      const config = (await import(/* @vite-ignore */ join(dir, 'config.mjs'))).default()
      expect(config.options.locale).toBe('fr')
      expect(config.options.locales).toEqual({
        fr: {
          ui: { add: 'Ajouter' },
        },
      })
      expect(config.locales.en).toEqual({
        ui: { add: 'Add' },
      })
    }
    finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('public api', () => {
  it('auto-imports only the public composables', () => {
    expect([...publicComposables]).toEqual([
      'useFormInputs',
      'useFormKitRepeater',
      'useFormKitSchema',
      'useInputEditor',
      'useInputEditorSchema',
    ])
  })
})
