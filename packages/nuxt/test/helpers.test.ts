import { describe, expect, it } from 'vitest'
import { formKitConfigSource } from '../src/formkit-config-source'
import { publicComposables } from '../src/public-api'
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
    expect(source).toContain('["fr"].map')
    expect(source).toContain('"counter": ownInput0')
    expect(source).toContain('typeof userConfig === \'function\'')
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
