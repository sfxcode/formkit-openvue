/// <reference types="vite/client" />
import type { FormKitNode, FormKitPlugin } from '@formkit/core'
import { isValidColumns } from './columnsClass'

// Dev-only warnings for failures that are otherwise silent (unregistered input type, misspelled option,
// invalid `columns`). Never active in a production build; the `import.meta.env.DEV` check is repeated
// inline so bundlers can drop the bodies and messages.
let enabled = true
// Registry of printed messages (message identity only, never form data).
const seen = new Set<string>()

export function setDiagnostics(value: boolean | undefined): void {
  enabled = value !== false
}

export function diagnosticsActive(): boolean {
  return import.meta.env.DEV && enabled
}

/** Print a warning once per message while diagnostics are active. */
export function warnOnce(message: string): void {
  if (!import.meta.env.DEV || !enabled || seen.has(message))
    return
  seen.add(message)
  console.warn(`[formkit-openvue] ${message}`)
}

/** Test helper: forget printed warnings and re-enable diagnostics. */
export function resetDiagnostics(): void {
  seen.clear()
  enabled = true
}

const knownOptions = new Set([
  'locales',
  'locale',
  'autoAnimate',
  'inputs',
  'plugins',
  'config',
  'diagnostics',
  // FormKit default config options
  'rules',
  'messages',
  'icons',
  'iconLoader',
  'iconLoaderUrl',
  'iconRegistry',
  'theme',
  'themeUrl',
  'classes',
  'delimiter',
  'locale',
  'validationVisibility',
  'validationLabel',
  'incompleteMessage',
  'globalInjections',
  'rootClasses',
  'plugins',
])

/** Warn about unknown top-level options passed to `FormKitOpenVue` / `createOpenVueFormKitConfig`. */
export function warnUnknownOptions(options: object): void {
  if (!import.meta.env.DEV || !enabled)
    return
  for (const key of Object.keys(options)) {
    if (!knownOptions.has(key))
      warnOnce(`Unknown option "${key}" was passed to FormKitOpenVue and is ignored by openvue. Put FormKit config options under \`config\`; check the spelling of "${key}".`)
  }
}

/** Warn when `columns` is not 1-4 (FormKitDataEdit / FormKitDataView render no grid for other values). */
export function warnInvalidColumns(columns: unknown, component: string): void {
  if (!import.meta.env.DEV || !enabled || isValidColumns(columns))
    return
  warnOnce(`${component}: columns must be 1, 2, 3 or 4, got ${JSON.stringify(columns)}.`)
}

/** FormKit plugin: warn when an input `type` has no registered definition (typo or missing FormKitOpenVue/inputs). */
export const diagnosticsPlugin: FormKitPlugin = (node: FormKitNode) => {
  if (!import.meta.env.DEV || !enabled || node.type !== 'input')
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
