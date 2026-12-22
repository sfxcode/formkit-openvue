# @sfxcode/formkit-openvue-nuxt

Nuxt module for [`@sfxcode/formkit-openvue`](https://github.com/sfxcode/formkit-openvue): FormKit with the OpenVue inputs and outputs, **without a `formkit.config.ts`**.

## Install

```bash
pnpm add @sfxcode/formkit-openvue-nuxt @openvue/nuxt-module @openvue/themes openvue
```

`@openvue/nuxt-module` (OpenVue's own Nuxt module, theme and component setup) is a prerequisite and is not installed for you. Its config key is `primevue`.

```ts
// nuxt.config.ts
import Aura from '@openvue/themes/aura'

export default defineNuxtConfig({
  modules: ['@openvue/nuxt-module', '@sfxcode/formkit-openvue-nuxt'],

  primevue: {
    options: { theme: { preset: Aura } },
    // formkit-openvue registers the components its inputs render itself:
    // keep them out of the auto import to avoid "already registered" warnings
    autoImport: false,
    components: {
      exclude: ['AutoComplete', 'CascadeSelect', 'Checkbox', 'Chip', 'ColorPicker', 'DatePicker', 'InputMask', 'InputNumber', 'InputOtp', 'InputText', 'Knob', 'Listbox', 'MultiSelect', 'Password', 'RadioButton', 'Rating', 'Select', 'SelectButton', 'Slider', 'Textarea', 'ToggleButton', 'ToggleSwitch', 'TreeSelect', 'Button'],
    },
  },
})
```

That is all: `<FormKit type="formInputText" name="email" />`, `formOutputText`, `formRepeater`, `<FormKitDataEdit :columns="2" />` and the rest work in pages and components.

The module registers FormKit (`FormKit`, `FormKitSchema`, `FormKitMessages`, `FormKitSummary`), `FormKitDataEdit` and `FormKitDataView`, auto-imports the public composables (`useFormInputs`, `useFormKitRepeater` (deprecated), `useFormKitSchema`, `useInputEditor`, `useInputEditorSchema`), adds the stylesheets (`@sfxcode/formkit-openvue/dist/style.css`, `@openvue/openicons`, FormKit multi-step CSS), registers the OpenVue components the inputs render, and installs a minimal `vue-i18n` (needed by the outputs) when your app has none.

## One language for the app, FormKit and OpenVue

The module follows the app's vue-i18n locale (`@nuxtjs/i18n`, or the minimal instance it installs). When the locale changes, FormKit switches to the same locale (`$formkit.setLocale`, add more with the `locales` option) and OpenVue gets translated strings for its calendar, password hints and empty messages (built in for `de` and `fr`; `en` and any locale without a preset keep the OpenVue defaults). You only change the locale:

```ts
const { locale } = useI18n()
locale.value = 'de' // app texts, FormKit messages and OpenVue strings
```

## Options

Configured under `formkitOpenVue` in `nuxt.config.ts`.

| Option         | Type                                | Default | Description |
|----------------|-------------------------------------|---------|-------------|
| `autoRegister` | `boolean`                           | `true`  | Install FormKit with all inputs, outputs and plugins, merged under your `formkit.config.ts`. Off: wire it up yourself. |
| `locales`      | `string[]`                          | `[]`    | More `@formkit/i18n` locales (`['fr', 'zh-CN']`); `de` and `en` are built in. |
| `locale`       | `string`                            | `'en'`  | Active FormKit locale. |
| `autoAnimate`  | `boolean \| { options, targets }`   | `true`  | `false` disables, an object customizes (as in the library). |
| `diagnostics`  | `boolean`                           | `true`  | Dev-only warnings for silent failures. |
| `inputs`       | `Record<string, string>`            | `{}`    | Your own inputs by type name: path of a module whose default export is the `createInput()` definition. |
| `plugins`      | `string[]`                          | `[]`    | Your own FormKit plugins: paths of modules whose default export is the plugin function. |
| `css`          | `boolean`                           | `true`  | Add the library, icon and multi-step stylesheets. |

## Custom inputs and plugins

Functions cannot live in `nuxt.config.ts`, so inputs and plugins are paths (aliases like `~` work):

```ts
formkitOpenVue: {
  inputs: { counter: '~/formkit/counter' },   // export default createInput(...)
  plugins: ['~/formkit/trimPlugin'],          // export default (node) => { ... }
}
```

## formkit.config.ts

You do not need one. If `formkit.config.ts` exists in the project root it is merged over the defaults: `inputs`, `rules`, `config` and `icons` are merged (yours win), `locales` and `messages` per locale and section, `plugins` are appended, every other option is yours. It may export an object or a function. **Do not wrap `createOpenVueFormKitConfig()` in it**: wrapping is unnecessary (the module already does it) and harmful (plugins would be installed twice; shared plugins are de-duplicated by identity, but your copy of the library options would still override the module options). `autoAnimate` and `diagnostics` are module options and are ignored (with a dev warning) in `formkit.config.ts`. `null` or `undefined` locale entries are skipped, they never remove a built-in locale.

## SSR

The module adds `@sfxcode/formkit-openvue` to `build.transpile` and Vite's `ssr.noExternal` (the library ships `.vue` sources). Server rendering is covered by a test that renders the playground without a `formkit.config.ts`.

## Why not `@formkit/nuxt`?

`@formkit/nuxt` is not used: this module installs FormKit's Vue plugin (`@formkit/vue`) itself in a runtime plugin. It needs no extra module, and its dependency tree currently fails this repository's `trustPolicy: no-downgrade` (`chokidar@4.0.3`). `FormKit` and `FormKitSchema` are registered as components by this module, so do not add `@formkit/nuxt` alongside it: the module logs an error and skips itself when it finds it.

## Requirements

`@openvue/nuxt-module` must be in `modules` (the module warns when it is missing) and `vue` is a peer dependency. FormKit's generated input ids are reset after every server render, so they are identical between requests.

## Develop

```bash
pnpm nuxt:dev     # playground
pnpm nuxt:build   # nuxt-module-build
pnpm nuxt:test    # unit tests and an SSR fixture test
```
