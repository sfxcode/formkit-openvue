// The generated module the runtime plugin installs FormKit from (`#build/formkit-openvue/formkit.config.mjs`): this
// library's config (`createOpenVueFormKitConfig`) with the consumer's own `formkit.config` laid over it, if they have one.
export interface FormKitConfigSourceOptions {
  /** Absolute path of `@sfxcode/formkit-openvue` (its `createOpenVueFormKitConfig`). */
  libraryPath: string
  /** Absolute path of this module's `mergeConfig` runtime module. */
  mergePath: string
  /** Absolute path of the consumer's own FormKit config, when they have one. */
  userConfig?: string
  /** Absolute path of `@formkit/i18n`, to look up the locales to register. */
  i18nPath?: string
  /** Locale names (`@formkit/i18n` keys, e.g. `de`, `zh-TW`) to register on top of the built-in `de` and `en`. */
  locales?: string[]
  /** Active locale. */
  locale?: string
  /** `false` or the (JSON) auto animate options. */
  autoAnimate?: boolean | { options?: Record<string, unknown>, targets?: Record<string, string[]> }
  diagnostics?: boolean
  /** Your own input and output definitions: type name -> absolute path of a module whose default export is the definition. */
  inputs?: Record<string, string>
  /** Your own FormKit plugins: absolute paths of modules whose default export is the plugin function. */
  plugins?: string[]
}

// Import specifiers use forward slashes on every platform.
const specifier = (path: string) => JSON.stringify(path.replaceAll('\\', '/'))

// A `@formkit/i18n` locale name (`fr`, `zh-TW`) and the named export for it (`fr`, `zhTW`).
const localeName = /^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/
const localeExport = (name: string) => name.replace(/-([A-Z0-9])/gi, (_, char: string) => char.toUpperCase())

/** Split the wanted locale names into those `@formkit/i18n` has (or that are built in) and the unknown ones. */
export function splitLocales(wanted: string[] = [], available: string[] = []) {
  const known: string[] = []
  const unknown: string[] = []
  for (const name of new Set(wanted)) {
    if (name === 'en' || name === 'de' || available.includes(name))
      known.push(name)
    else
      unknown.push(name)
  }
  return { known, unknown }
}

export function formKitConfigSource(options: FormKitConfigSourceOptions): string {
  const locales = (options.locales ?? []).filter(name => name !== 'en' && name !== 'de' && localeName.test(name))
  const inputEntries = Object.entries(options.inputs ?? {})
  const plugins = options.plugins ?? []

  const args: string[] = []
  if (options.locale)
    args.push(`locale: ${JSON.stringify(options.locale)}`)
  if (options.autoAnimate !== undefined)
    args.push(`autoAnimate: ${JSON.stringify(options.autoAnimate)}`)
  if (options.diagnostics !== undefined)
    args.push(`diagnostics: ${JSON.stringify(options.diagnostics)}`)
  if (locales.length && options.i18nPath)
    args.push(`locales: { ${locales.map((name, index) => `${JSON.stringify(name)}: ownLocale${index}`).join(', ')} }`)
  if (inputEntries.length)
    args.push(`inputs: { ${inputEntries.map(([name], index) => `${JSON.stringify(name)}: ownInput${index}`).join(', ')} }`)
  if (plugins.length)
    args.push(`plugins: [${plugins.map((_, index) => `ownPlugin${index}`).join(', ')}]`)

  return `${[
    ...inputEntries.map(([, path], index) => `import ownInput${index} from ${specifier(path)}`),
    ...plugins.map((path, index) => `import ownPlugin${index} from ${specifier(path)}`),
    locales.length && options.i18nPath
      ? `import { ${locales.map((name, index) => `${localeExport(name)} as ownLocale${index}`).join(', ')} } from ${specifier(options.i18nPath)}`
      : '',
    `import { createOpenVueFormKitConfig } from ${specifier(options.libraryPath)}`,
    `import { mergeFormKitConfig } from ${specifier(options.mergePath)}`,
    options.userConfig
      ? `import userConfig from ${specifier(options.userConfig)}`
      : '',
    'export default () => mergeFormKitConfig(',
    `  createOpenVueFormKitConfig({ ${args.join(', ')} }),`,
    options.userConfig ? '  typeof userConfig === \'function\' ? userConfig() : userConfig,' : '  {},',
    ')',
  ].filter(Boolean).join('\n')}\n`
}
