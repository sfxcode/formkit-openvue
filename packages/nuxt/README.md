# @sfxcode/nuxt-openvue-formkit

Nuxt module for [`@sfxcode/formkit-openvue`](https://github.com/sfxcode/formkit-openvue): FormKit with the OpenVue inputs and outputs, **without a `formkit.config.ts`**.

## Install

> **Breaking change:** `@openvue/nuxt-module` and `@openvue/themes` are now dependencies of this module (no longer peer or separate installs), Nuxt 4.1 or later is required, and `@openvue/nuxt-module` should be removed from `modules`. The default theme is Aura: remove your own `primevue` theme block or set `theme: false`.

```bash
pnpm add @sfxcode/nuxt-openvue-formkit openvue
```

`@openvue/nuxt-module` (OpenVue's own Nuxt module, config key `primevue`) and `@openvue/themes` are dependencies of this module and are installed and registered for you (Nuxt `moduleDependencies`): do not add `@openvue/nuxt-module` to `modules`, a single module is enough. Requires Nuxt 4.1 or later.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@sfxcode/nuxt-openvue-formkit'],
})
```

The Aura theme (dark mode selector `.p-dark`) is applied by default. Pick another preset or selector with the `theme` option, or set `theme: false` to configure the theme yourself:

```ts
formkitOpenVue: {
  theme: { preset: 'lara', darkModeSelector: '.my-dark' }, // aura | lara | nora | material | nide; darkModeSelector: false for none
}
```

The module only passes defaults to `@openvue/nuxt-module`: whatever you set under `primevue` wins. If the app sets its own theme (`primevue.importTheme`, `primevue.options.theme` or `primevue.options.unstyled`), the default theme is not applied. `primevue: false` disables OpenVue's own config (as for `@openvue/nuxt-module` itself). The components the inputs render are registered by formkit-openvue without overriding components you already registered, so you do not need to exclude them from the auto import.

That is all: `<FormKit type="formInputText" name="email" />`, `formOutputText`, `formRepeater`, `<FormKitDataEdit :columns="2" />` and the rest work in pages and components.

The module registers FormKit (`FormKit`, `FormKitSchema`, `FormKitMessages`, `FormKitSummary`), `FormKitDataEdit` and `FormKitDataView`, auto-imports the public composables (`useFormInputs`, `useFormKitRepeater` (deprecated), `useFormKitSchema`, `useInputEditor`, `useInputEditorSchema`), adds the stylesheets (`@sfxcode/formkit-openvue/dist/style.css`, `@openvue/openicons`, FormKit multi-step CSS), registers the OpenVue components the inputs render, and installs a minimal `vue-i18n` (needed by the outputs) when your app has none.

## One language for the app, FormKit and OpenVue

The module follows the app's vue-i18n locale (`@nuxtjs/i18n`, or the minimal instance it installs). When the locale changes, FormKit switches to the same locale (`$formkit.setLocale`, add more with the `locales` option) and OpenVue gets translated strings for its calendar, password hints and empty messages (built in for `de` and `fr`; `en` and any locale without a preset keep the OpenVue defaults). You only change the locale:

```ts
const { locale } = useI18n()
locale.value = 'de' // app texts, FormKit messages and OpenVue strings
```

A regional code (`de-DE`, `fr-CA`) uses the preset of its language. The locale must be registered with FormKit (`de` and `en` are built in, add the others with the `locales` option): in development a warning tells when it is not. Presets are applied over the `primevue.options.locale` you set (it is the base, it cannot be told apart from the OpenVue defaults at plugin time): put overrides for a language in `openvueLocales`.

With `@nuxtjs/i18n` the app provides the vue-i18n messages and formats: the outputs need the `formkit.form.true` and `formkit.form.false` messages and the named number formats (`decimal`, `short`, `percent`, `currency`) and date formats (`short`, `long`, `rangeYear`, `rangeMonth`, `rangeDay`) in every locale. The minimal fallback instance (no other i18n) has them for `en`, `de`, `fr` and the `locales` option, with a currency per language.

## Options

Configured under `formkitOpenVue` in `nuxt.config.ts`.

| Option         | Type                                | Default | Description |
|----------------|-------------------------------------|---------|-------------|
| `autoRegister` | `boolean`                           | `true`  | Install FormKit with all inputs, outputs and plugins, merged under your `formkit.config.ts`. Off: wire it up yourself. |
| `locales`      | `string[]`                          | `[]`    | More `@formkit/i18n` locales (`['fr', 'zh']`); `de` and `en` are built in. |
| `locale`       | `string`                            | `'en'`  | Seeds the generated FormKit config and the fallback i18n. With `@nuxtjs/i18n` its locale wins at plugin time. |
| `syncLocale`   | `boolean`                           | `true`  | Follow the app's vue-i18n locale with FormKit and OpenVue. |
| `openvueLocales` | `Record<string, Record<string, any>>` | `{}` | OpenVue strings by locale code, laid over the built-in `de` and `fr` presets (JSON only). |
| `autoAnimate`  | `boolean \| { options, targets }`   | `true`  | `false` disables, an object customizes (as in the library). |
| `diagnostics`  | `boolean`                           | `true`  | Dev-only warnings for silent failures. |
| `inputs`       | `Record<string, string>`            | `{}`    | Your own inputs by type name: path of a module whose default export is the `createInput()` definition. |
| `plugins`      | `string[]`                          | `[]`    | Your own FormKit plugins: paths of modules whose default export is the plugin function. |
| `css`          | `boolean`                           | `true`  | Add the library, icon and multi-step stylesheets. |
| `theme`        | `false \| { preset, darkModeSelector }` | `{ preset: 'aura', darkModeSelector: '.p-dark' }` | OpenVue theme handed to `@openvue/nuxt-module`. `false`: bring your own. |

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

The module adds `@sfxcode/formkit-openvue` to `build.transpile` (the library ships `.vue` sources). Server rendering is covered by a test that renders the playground without a `formkit.config.ts`.

## Why not `@formkit/nuxt`?

`@formkit/nuxt` is not used: this module installs FormKit's Vue plugin (`@formkit/vue`) itself in a runtime plugin. It needs no extra module, and its dependency tree currently fails this repository's `trustPolicy: no-downgrade` (`chokidar@4.0.3`). `FormKit` and `FormKitSchema` are registered as components by this module, so do not add `@formkit/nuxt` alongside it: the module logs an error and skips itself when it finds it.

## Requirements

Nuxt 4.1 or later (`moduleDependencies`). Peer dependencies: `nuxt`, `vue` and `openvue`. FormKit's generated input ids are reset after every server render, so sequential renders get identical ids (the counter is process-wide: concurrent renders can interleave).

`@openvue/nuxt-module` pins `openvue` to an exact version (1.2.0): keep both in lockstep, e.g. with `pnpm.overrides` (`"openvue": "1.2.0"`), or two copies get installed.

## Develop

```bash
pnpm nuxt:dev     # playground
pnpm nuxt:build   # nuxt-module-build
pnpm nuxt:test    # unit tests and an SSR fixture test
```
