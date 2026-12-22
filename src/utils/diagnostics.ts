import type { FormKitNode, FormKitPlugin } from '@formkit/core'

// Dev-only warnings for failures that are otherwise silent (unregistered input type, misspelled option,
// invalid `columns`). Never active when `NODE_ENV` is `production`.
let enabled = true
// Registry of printed messages (message identity only, never form data).
const seen = new Set<string>()

/**
 * True outside production builds. Uses `process.env.NODE_ENV` (replaced statically by Vite, webpack,
 * rspack and esbuild in apps), never Vite-only env access. Evaluates to false where `process` is missing.
 */
export function isDev(): boolean {
  try {
    // eslint-disable-next-line node/prefer-global/process
    return process.env.NODE_ENV !== 'production'
  }
  catch {
    return false
  }
}

export function setDiagnostics(value: boolean | undefined): void {
  enabled = value !== false
}

export function diagnosticsActive(): boolean {
  return isDev() && enabled
}

// Production tree-shaking: every diagnostics body is wrapped as `try { if (process.env.NODE_ENV !== 'production' && ...) }`.
// Bundlers replace `process.env.NODE_ENV` statically, so the condition folds to `false` and the body (warning texts,
// option registry) is dropped. The try/catch keeps a missing `process` (unreplaced, no Node) from throwing: diagnostics stay off.

/** Print a warning once per message while diagnostics are active. */
export function warnOnce(message: string): void {
  try {
    // eslint-disable-next-line node/prefer-global/process
    if (process.env.NODE_ENV !== 'production' && enabled && !seen.has(message)) {
      seen.add(message)
      console.warn(`[formkit-openvue] ${message}`)
    }
  }
  catch {}
}

/** Test helper: forget printed warnings and re-enable diagnostics. */
export function resetDiagnostics(): void {
  seen.clear()
  enabled = true
}

// Top-level keys: openvue options plus FormKit `defaultConfig` / `plugin` options (PluginConfigs and node options).
// Node config such as `rootClasses` or `validationVisibility` belongs under `config`.
const knownOptions = /* @__PURE__ */ new Set([
  'autoAnimate',
  'diagnostics',
  'rules',
  'locales',
  'inputs',
  'messages',
  'locale',
  'theme',
  'iconLoaderUrl',
  'iconLoader',
  'icons',
  'plugins',
  'config',
  'alias',
  'schemaAlias',
  'props',
  'value',
  'name',
  'type',
  'children',
  'index',
  'sync',
  'parent',
])

// Keys that belong at the top level and do nothing inside the FormKit node `config`.
// (`locale` and `iconLoader` are valid there: FormKit reads them from the node config.)
const topLevelOnlyKeys = /* @__PURE__ */ new Set([
  'rules',
  'messages',
  'locales',
  'inputs',
  'plugins',
  'icons',
  'theme',
])

/** Warn about unknown top-level options passed to `FormKitOpenVue` / `createOpenVueFormKitConfig`. */
export function warnUnknownOptions(options: object): void {
  try {
    // eslint-disable-next-line node/prefer-global/process
    if (process.env.NODE_ENV !== 'production' && enabled) {
      for (const key of Object.keys(options)) {
        if (!knownOptions.has(key))
          warnOnce(`Unknown option "${key}" was passed to FormKitOpenVue and is ignored by openvue. FormKit node config (rootClasses, classes, validationVisibility, ...) belongs under \`config\`; otherwise check the spelling of "${key}".`)
      }
      const config = (options as { config?: unknown }).config
      if (config && typeof config === 'object') {
        for (const key of Object.keys(config)) {
          if (topLevelOnlyKeys.has(key))
            warnOnce(`"${key}" was passed inside \`config\` and is ignored there. Move it to the top-level \`${key}\` option of FormKitOpenVue.`)
        }
      }
    }
  }
  catch {}
}

/** FormKit plugin: warn when an input `type` has no registered definition (typo or missing FormKitOpenVue/inputs). */
export const diagnosticsPlugin: FormKitPlugin = (node: FormKitNode) => {
  try {
    // eslint-disable-next-line node/prefer-global/process
    if (process.env.NODE_ENV !== 'production' && enabled && node.type === 'input') {
      node.on('created', () => {
        const type = node.props.type
        if (typeof type === 'string' && !node.props.definition) {
          warnOnce(`Input type "${type}" is not registered, so it renders nothing.${/^form[A-Z]/.test(type)
            ? ' Install the FormKitOpenVue plugin or add it to `inputs` (check the spelling).'
            : ''}`)
        }
      })
    }
  }
  catch {}
}
