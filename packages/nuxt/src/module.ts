import type { NuxtModule } from '@nuxt/schema'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addComponent, addImports, addPlugin, createResolver, defineNuxtModule, hasNuxtModule, resolvePath, useLogger } from '@nuxt/kit'
import { formKitConfigSource, splitLocales } from './formkit-config-source'
import { formKitComponents, libraryComponents, publicComposables } from './public-api'
import { findUserFormKitConfig } from './user-config'

const LIBRARY = '@sfxcode/formkit-openvue'
const SELF = '@sfxcode/nuxt-openvue-formkit'

export interface ModuleOptions {
  /**
   * Install FormKit with the OpenVue inputs and outputs, the asterisk, multi-step and auto animate plugins and the
   * `de` and `en` locales, merged under your own `formkit.config.ts` (if you have one). Turn off to wire FormKit up
   * yourself (`app.use(FormKitOpenVue)` or `createOpenVueFormKitConfig()` in your own plugin).
   * @default true
   */
  autoRegister?: boolean
  /**
   * More languages FormKit knows, by their `@formkit/i18n` name (`['fr', 'zh']`); `de` and `en` are built in.
   * Your own `formkit.config.ts` can add more (`locales`), they are merged. Needs `autoRegister`.
   * @default []
   */
  locales?: string[]
  /**
   * The active FormKit locale. Needs `autoRegister`.
   * @default 'en'
   */
  locale?: string
  /**
   * Make the app's vue-i18n locale drive FormKit (`setLocale`) and the OpenVue strings (calendar, hints).
   * Needs `autoRegister`.
   * @default true
   */
  syncLocale?: boolean
  /**
   * OpenVue (PrimeVue style) locale strings by locale code, laid over the built-in `de` and `fr` presets
   * (`{ it: { today: 'Oggi' } }`). Must be JSON.
   * @default {}
   */
  openvueLocales?: Record<string, Record<string, any>>
  /**
   * `false` disables auto animation, an object (`{ options, targets }`, as for the library) customizes it.
   * Needs `autoRegister`.
   * @default true
   */
  autoAnimate?: boolean | { options?: Record<string, unknown>, targets?: Record<string, string[]> }
  /**
   * Dev-only warnings for failures that are otherwise silent (unregistered input type, unknown option, ...).
   * Never active in a production build.
   * @default true
   */
  diagnostics?: boolean
  /**
   * Your own input and output definitions, by type name: the path of a module (aliases like `~` work) whose default
   * export is the `createInput()` definition. Functions cannot live in `nuxt.config.ts`, so it is a path. Needs `autoRegister`.
   * @example { inputs: { myOutput: '~/formkit/myOutput' } }
   * @default {}
   */
  inputs?: Record<string, string>
  /**
   * Your own FormKit plugins: paths of modules (aliases like `~` work) whose default export is the plugin function.
   * Appended to the default plugins. Needs `autoRegister`.
   * @example { plugins: ['~/formkit/myPlugin'] }
   * @default []
   */
  plugins?: string[]
  /**
   * Add the stylesheets: `@sfxcode/formkit-openvue/dist/style.css`, `@openvue/openicons` and the FormKit multi-step CSS.
   * Turn off if you import (or compile `formkit-openvue.scss`) yourself.
   * @default true
   */
  css?: boolean
  /**
   * The OpenVue theme, handed to `@openvue/nuxt-module` (a dependency of this module, no need to list it in `modules`).
   * `preset` is one of the `@openvue/themes` presets, `darkModeSelector` the CSS selector of the dark mode (`false` for none).
   * Not applied when the app sets its own theme (`primevue.importTheme`, `primevue.options.theme` or `primevue.options.unstyled`).
   * `false` leaves the theme to you entirely.
   * @default { preset: 'aura', darkModeSelector: '.p-dark' }
   */
  theme?: false | { preset?: ThemePreset, darkModeSelector?: string | false }
}

type ThemePreset = 'aura' | 'lara' | 'nora' | 'material' | 'nide'

interface ModuleNuxt { options: { rootDir: string, buildDir: string, formkitOpenVue?: ModuleOptions, primevue?: any } }

const themeFile = (buildDir: string) => join(buildDir, 'formkit-openvue', 'theme.mjs')

// Rewritten on every template regeneration (Nuxt empties the build directory between its phases), but only when the
// content changed: an identical rewrite still touches the file, and the dev server's watcher reloads the app for it.
function writeIfChanged(file: string, content: string) {
  if (existsSync(file) && readFileSync(file, 'utf8') === content)
    return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

function themeSource(presetPath: string, darkModeSelector: string | false | undefined) {
  const options = darkModeSelector === false
    ? '{}'
    : `{ darkModeSelector: ${JSON.stringify(darkModeSelector ?? '.p-dark')} }`
  return `import preset from ${JSON.stringify(presetPath)}\nexport default { preset, options: ${options} }\n`
}

const formKitOpenVueModule: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@sfxcode/nuxt-openvue-formkit',
    configKey: 'formkitOpenVue',
    compatibility: { nuxt: '>=4.1.0' },
  },
  defaults: {
    autoRegister: true,
    locales: [],
    syncLocale: true,
    openvueLocales: {},
    autoAnimate: true,
    diagnostics: true,
    inputs: {},
    plugins: [],
    css: true,
    theme: { preset: 'aura', darkModeSelector: '.p-dark' },
  },
  // Only `defaults`, never `overrides`: whatever the app configures under `primevue` wins.
  moduleDependencies(nuxt) {
    const { options } = nuxt as unknown as ModuleNuxt
    const primevue = options.primevue
    const appTheme = primevue && (primevue.importTheme || primevue.options?.theme !== undefined || primevue.options?.unstyled)
    const theme = options.formkitOpenVue?.theme === false || appTheme
      ? {}
      : {
          importTheme: {
            as: 'FormKitOpenVueTheme',
            from: themeFile(options.buildDir),
          },
        }
    // `autoImport: false`: @openvue/nuxt-module registers every component through Nuxt (`addComponent`) either way;
    // its default `autoImport: true` adds unplugin-vue-components on top, a second resolver for the same names that
    // keeps its own state in the dev server. One resolver (Nuxt's) is enough, the app can still turn it on.
    const defaults = { autoImport: false, ...theme }
    return {
      '@openvue/nuxt-module': { version: '^1.2.0', defaults },
    }
  },
  async setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)
    const logger = useLogger('formkit-openvue')

    if (hasNuxtModule('@formkit/nuxt', nuxt)) {
      logger.error('`@formkit/nuxt` is installed next to @sfxcode/nuxt-openvue-formkit. This module installs FormKit itself (and registers FormKit and FormKitSchema): remove `@formkit/nuxt` from `modules`, the module is skipped.')
      return
    }

    // Resolved from this module, whatever the consumer hoists.
    const resolveFromHere = (name: string) => fileURLToPath(import.meta.resolve(name))
    const libraryPath = resolveFromHere(LIBRARY)
    // The runtime plugin imports `@formkit/vue` by its bare name (the consumer's resolution), the components come from
    // here. A package manager that installs two copies would split them; it is a dependency of this module and of the
    // library with the same range, so one copy is the normal case and aliasing a public package name is not worth it.
    const formKitVuePath = resolveFromHere('@formkit/vue')

    // The library ships `.vue` sources and imports `openvue` subpaths: bundle it instead of leaving it to Node (SSR).
    nuxt.options.build.transpile.push(LIBRARY)
    // Nested form: resolved from this package, so a hoisting-free install finds them.
    nuxt.options.vite.optimizeDeps = {
      ...nuxt.options.vite.optimizeDeps,
      include: [
        ...(nuxt.options.vite.optimizeDeps?.include ?? []),
        `${SELF} > @formkit/vue`,
        `${SELF} > @formkit/addons`,
        `${SELF} > @formkit/vue > @formkit/inputs`,
      ],
    }

    if (options.theme !== false) {
      const preset = options.theme?.preset ?? 'aura'
      const presetPath = fileURLToPath(import.meta.resolve(`@openvue/themes/${preset}`))
      const file = themeFile((nuxt as unknown as ModuleNuxt).options.buildDir)
      const write = () => writeIfChanged(file, themeSource(presetPath, options.theme?.darkModeSelector))
      write()
      nuxt.hook('modules:done', write)
      nuxt.hook('build:before', write)
      nuxt.hook('app:templates', write)
    }

    let knownLocales: string[] = []
    if (options.autoRegister) {
      const i18nPath = fileURLToPath(import.meta.resolve('@formkit/i18n'))
      const { locales } = await import(i18nPath) as { locales: Record<string, unknown> }
      const { known, unknown } = splitLocales(options.locales, Object.keys(locales))
      knownLocales = known
      if (unknown.length)
        logger.warn(`formkitOpenVue.locales: unknown @formkit/i18n locale(s) ${unknown.map(name => `"${name}"`).join(', ')}, skipped. Known: ${Object.keys(locales).join(', ')}.`)
      const inputs = Object.fromEntries(await Promise.all(Object.entries(options.inputs ?? {}).map(async ([name, path]) => [name, await resolvePath(path)])))
      const plugins = await Promise.all((options.plugins ?? []).map(path => resolvePath(path)))
      const userConfig = findUserFormKitConfig((nuxt as unknown as ModuleNuxt).options.rootDir)
      const file = join((nuxt as unknown as ModuleNuxt).options.buildDir, 'formkit-openvue', 'formkit.config.mjs')
      const write = () => writeIfChanged(file, formKitConfigSource({
        libraryPath,
        mergePath: resolver.resolve('./runtime/mergeConfig'),
        userConfig,
        i18nPath,
        locales: knownLocales,
        locale: options.locale,
        autoAnimate: options.autoAnimate,
        diagnostics: options.diagnostics,
        inputs,
        plugins,
      }))
      write()
      // Nuxt empties the build directory between its phases
      nuxt.hook('modules:done', write)
      nuxt.hook('build:before', write)
      nuxt.hook('app:templates', write)
    }

    else {
      // the runtime plugin imports it either way
      const file = join((nuxt as unknown as ModuleNuxt).options.buildDir, 'formkit-openvue', 'formkit.config.mjs')
      const write = () => writeIfChanged(file, 'export default () => ({})\n')
      write()
      nuxt.hook('modules:done', write)
      nuxt.hook('build:before', write)
      nuxt.hook('app:templates', write)
    }

    nuxt.options.runtimeConfig.public.formkitOpenVue = {
      ...(nuxt.options.runtimeConfig.public.formkitOpenVue as Record<string, unknown> | undefined),
      autoRegister: options.autoRegister ?? true,
      locale: options.locale ?? 'en',
      locales: [
        ...new Set(['en', 'de', 'fr', ...knownLocales]),
      ],
      syncLocale: options.syncLocale ?? true,
      openvueLocales: options.openvueLocales ?? {},
    }

    addPlugin(resolver.resolve('./runtime/plugin'))

    for (const name of formKitComponents)
      addComponent({ name, export: name, filePath: formKitVuePath })
    for (const name of libraryComponents)
      addComponent({ name, export: name, filePath: libraryPath })

    // Only the public composables, the library's internals stay out of the auto-imports.
    addImports(publicComposables.map(name => ({ name, from: libraryPath })))

    if (options.css) {
      // absolute, so they resolve whatever the consumer's package manager hoists
      nuxt.options.css.push(
        fileURLToPath(import.meta.resolve(`${LIBRARY}/dist/style.css`)),
        fileURLToPath(import.meta.resolve('@openvue/openicons/openicons.css')),
        fileURLToPath(import.meta.resolve('@formkit/addons/css/multistep')),
      )
    }
  },
})

export default formKitOpenVueModule
