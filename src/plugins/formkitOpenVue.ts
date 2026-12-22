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
  /** Locale messages, merged over the built-in `de` and `en`. */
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
  /** Remaining FormKit default config options (rules, messages, ...), wins over defaults. */
  config?: DefaultConfigOptions
}

const defaultAutoAnimateOptions: Partial<AutoAnimateOptions> = { duration: 250, easing: 'ease-in-out' }
const defaultAutoAnimateTargets: AutoAnimateTargets = {
  global: ['outer', 'inner'],
  form: ['form'],
  formRepeater: ['input'],
}

/**
 * Builds the FormKit config (to pass to `defaultConfig`) with all openvue inputs, outputs and plugins.
 * User values are merged over the defaults.
 */
export function createOpenVueFormKitConfig(overrides: FormKitOpenVueOptions = {}): DefaultConfigOptions {
  const { locales, locale, autoAnimate = true, inputs, plugins, config, diagnostics = true, ...rest } = overrides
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
  if (import.meta.env.DEV && diagnostics)
    defaultPlugins.push(diagnosticsPlugin)

  const { plugins: configPlugins, inputs: configInputs, locales: configLocales, ...configRest } = config ?? {}

  return {
    locale: 'en',
    ...rest,
    ...configRest,
    ...(locale
      ? { locale }
      : {}),
    locales: {
      de,
      en,
      ...configLocales,
      ...locales,
    },
    inputs: {
      ...formInputs,
      ...formOutputs,
      ...configInputs,
      ...inputs,
    },
    plugins: [
      ...defaultPlugins,
      ...(configPlugins ?? []),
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
