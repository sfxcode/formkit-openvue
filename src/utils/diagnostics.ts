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

/** Print a warning once per message while diagnostics are active. */
export function warnOnce(message: string): void {
  if (!isDev() || !enabled || seen.has(message))
    return
  seen.add(message)
  console.warn(`[formkit-openvue] ${message}`)
}

/** Test helper: forget printed warnings and re-enable diagnostics. */
export function resetDiagnostics(): void {
  seen.clear()
  enabled = true
}

// Top-level keys: openvue options plus FormKit `defaultConfig` options (PluginConfigs and node options).
// Node config such as `rootClasses` or `validationVisibility` belongs under `config`.
const knownOptions = new Set([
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
  'props',
  'value',
  'name',
  'type',
  'children',
  'index',
  'sync',
  'parent',
])

/** Warn about unknown top-level options passed to `FormKitOpenVue` / `createOpenVueFormKitConfig`. */
export function warnUnknownOptions(options: object): void {
  if (!isDev() || !enabled)
    return
  for (const key of Object.keys(options)) {
    if (!knownOptions.has(key))
      warnOnce(`Unknown option "${key}" was passed to FormKitOpenVue and is ignored by openvue. FormKit node config (rootClasses, classes, validationVisibility, ...) belongs under \`config\`; otherwise check the spelling of "${key}".`)
  }
}

/** FormKit plugin: warn when an input `type` has no registered definition (typo or missing FormKitOpenVue/inputs). */
export const diagnosticsPlugin: FormKitPlugin = (node: FormKitNode) => {
  if (!isDev() || !enabled || node.type !== 'input')
    return
  node.on('created', () => {
    const type = node.props.type
    if (typeof type === 'string' && !node.props.definition) {
      warnOnce(`Input type "${type}" is not registered, so it renders nothing.${/^form[A-Z]/.test(type)
        ? ' Install the FormKitOpenVue plugin or add it to `inputs` (check the spelling).'
        : ''}`)
    }
  })
}
