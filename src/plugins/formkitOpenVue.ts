import type { AutoAnimateOptions } from '@formkit/auto-animate'
import type { FormKitPlugin } from '@formkit/core'
import type { DefaultConfigOptions } from '@formkit/vue'
import type { App, Plugin } from 'vue'
import type { AutoAnimateTargets } from './autoAnimate'
import { createMultiStepPlugin } from '@formkit/addons'
import { de, en } from '@formkit/i18n'
import { defaultConfig, plugin } from '@formkit/vue'
import { formInputs, formOutputs } from '../definitions'
import { diagnosticsPlugin, setDiagnostics, warnUnknownOptions } from '../utils/diagnostics'
import { addFormAsteriskPlugin } from './asterisk'
import { createAutoAnimatePlugin } from './autoAnimate'

export interface OpenVueAutoAnimateOptions {
  /** AutoAnimate options (duration, easing, ...). */
  options?: Partial<AutoAnimateOptions>
  /** Sections to animate per input type, merged over the defaults. */
  targets?: AutoAnimateTargets
}

export interface FormKitOpenVueOptions extends DefaultConfigOptions {
  /** Locale messages, deep-merged over the built-in `de` and `en` (per locale, `validation` and `ui` per message). */
  locales?: DefaultConfigOptions['locales']
  /** Active locale, default `en`. */
  locale?: string
  /** `false` disables auto animation, an object customizes it. Default `true`. */
  autoAnimate?: boolean | OpenVueAutoAnimateOptions
  /** Additional inputs, merged over the openvue inputs and outputs. */
  inputs?: DefaultConfigOptions['inputs']
  /** Additional plugins, appended to the default plugins. */
  plugins?: FormKitPlugin[]
  /** Dev-only console warnings for silent no-ops (unregistered input type, unknown option, ...). Default `true`. */
  diagnostics?: boolean
  /** FormKit node config (rootClasses, classes, validationVisibility, delimiter, ...), forwarded unchanged like `defaultConfig({ config })`. */
  config?: DefaultConfigOptions['config']
}

const defaultAutoAnimateOptions: Partial<AutoAnimateOptions> = { duration: 250, easing: 'ease-in-out' }
const defaultAutoAnimateTargets: AutoAnimateTargets = {
  global: ['outer', 'inner'],
  form: ['form'],
  formRepeater: ['input'],
}

type Locales = NonNullable<DefaultConfigOptions['locales']>

/** Merge user locales over the built-in `de` and `en`: per locale, with `validation` and `ui` merged one level deeper. */
function mergeLocales(user: Locales = {}): Locales {
  const merged: Record<string, any> = { de, en }
  for (const [key, value] of Object.entries(user ?? {})) {
    // skip empty entries (conditional spreads, lazily loaded locales) and prototype keys
    if (!value || typeof value !== 'object' || key === '__proto__')
      continue
    const base: Record<string, any> = merged[key] ?? {}
    const next: Record<string, any> = {
      ...base,
      ...value,
    }
    for (const section of ['validation', 'ui']) {
      if (base[section] && (value as Record<string, any>)[section]) {
        next[section] = {
          ...base[section],
          ...(value as Record<string, any>)[section],
        }
      }
    }
    merged[key] = next
  }
  return merged as Locales
}

/**
 * Builds the FormKit config (to pass to `defaultConfig`) with all openvue inputs, outputs and plugins.
 * User values are merged over the defaults.
 */
export function createOpenVueFormKitConfig(overrides: FormKitOpenVueOptions = {}): DefaultConfigOptions {
  const { locales, locale, autoAnimate = true, inputs, plugins, diagnostics = true, ...rest } = overrides
  setDiagnostics(diagnostics)
  warnUnknownOptions(overrides)

  const animate = typeof autoAnimate === 'object'
    ? autoAnimate
    : {}
  const defaultPlugins: FormKitPlugin[] = []
  if (autoAnimate !== false) {
    defaultPlugins.push(createAutoAnimatePlugin(
      {
        ...defaultAutoAnimateOptions,
        ...animate.options,
      },
      {
        ...defaultAutoAnimateTargets,
        ...animate.targets,
      },
    ))
  }
  defaultPlugins.push(addFormAsteriskPlugin, createMultiStepPlugin())
  try {
    // Inline guard so bundlers drop diagnostics from production builds; see utils/diagnostics.ts.
    // eslint-disable-next-line node/prefer-global/process
    if (process.env.NODE_ENV !== 'production' && diagnostics)
      defaultPlugins.push(diagnosticsPlugin)
  }
  catch {}

  return {
    locale: 'en',
    ...rest,
    ...(locale
      ? { locale }
      : {}),
    locales: mergeLocales(locales),
    inputs: {
      ...formInputs,
      ...formOutputs,
      ...inputs,
    },
    plugins: [
      ...defaultPlugins,
      ...(plugins ?? []),
    ],
  }
}

/** Vue plugin: `app.use(FormKitOpenVue, options)` replaces a custom `formkit.config.ts`. */
export const FormKitOpenVue: Plugin<[FormKitOpenVueOptions?]> = {
  install(app: App, options: FormKitOpenVueOptions = {}) {
    app.use(plugin, defaultConfig(createOpenVueFormKitConfig(options)))
  },
}
