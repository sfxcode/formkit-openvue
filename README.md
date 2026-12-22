# FormKit - OpenVue

OpenVue based [FormKit Inputs](https://sfxcode.github.io/formkit-openvue/guide/inputs.html) for using [FormKit](https://formkit.com/) with the [OpenVue](https://github.com/openvi-foundation/openvue) UI Framework (`openvue`).

Main focus of this project is to provide configuration based forms with validation.

In addition, you can use the same pattern for **data output** from **schema** using [FormOutputs](https://sfxcode.github.io/formkit-openvue/guide/outputs.html).

## OpenVue Versions

Actual OpenVue Version of the main branch is *1.0.0.*

This package replaces the former PrimeVue based `@sfxcode/formkit-primevue`. It uses the open source [OpenVue](https://github.com/openvi-foundation/openvue) components (`openvue`, `@openvue/themes`, `@openvue/openicons`) instead of PrimeVue.

## Migration from PrimeVue

Migrating from `@sfxcode/formkit-primevue` to `@sfxcode/formkit-openvue`:

1. Replace the package and the UI framework

   ```bash
   pnpm remove @sfxcode/formkit-primevue primevue @primeuix/themes primeicons
   pnpm add @sfxcode/formkit-openvue openvue @openvue/themes @openvue/openicons
   ```

2. Update the imports (including `/components`, `/composables` and the scss file)

   ```typescript
   // before
   import { primeInputs, primeOutputs } from '@sfxcode/formkit-primevue'
   // after
   import { formInputs, formOutputs } from '@sfxcode/formkit-openvue'
   ```

3. Rename the input and output types in your schemas: the `prime` prefix is now `form`

   | PrimeVue                      | OpenVue                      |
   |-------------------------------|------------------------------|
   | `type: 'primeInputText'`      | `type: 'formInputText'`      |
   | `type: 'primeSelect'`         | `type: 'formSelect'`         |
   | `type: 'primeOutputText'`     | `type: 'formOutputText'`     |
   | `primeInputs`, `primeOutputs` | `formInputs`, `formOutputs`  |
   | `usePrimeInputs()`            | `useFormInputs()`            |
   | `PrimeInputText` (component)  | `FormInputText` (component)  |

   A search and replace of `prime` followed by an uppercase letter (`prime[A-Z]` -> `form`, `Prime[A-Z]` -> `Form`) covers most of it.

4. Replace PrimeVue with OpenVue in your app setup: use the `openvue` components, themes and `@openvue/openicons` (instead of PrimeIcons) and register them as you did with PrimeVue.

5. Update custom CSS: selectors like `[data-type="primeCheckbox"]` become `[data-type="formCheckbox"]`.

Also rename the i18n keys `formkit.prime.true` / `formkit.prime.false` to `formkit.form.true` / `formkit.form.false`. If you use `useInputEditor`, its data fields `prime`, `prime_key` and `prime_value` are now `form`, `form_key` and `form_value`. The stylesheet is now `formkit-openvue.scss` (update imports of `dist/sass/formkit-primevue.scss`). Not changed: the `p-formkit` wrapper class.

## Build

[![CI](https://github.com/sfxcode/formkit-openvue/actions/workflows/deploy.yml/badge.svg)](https://github.com/sfxcode/formkit-openvue/actions/workflows/deploy.yml)

[![Netlify Status](https://api.netlify.com/api/v1/badges/6142cb73-02e0-4b2a-9ca3-25496f59ba9b/deploy-status)](https://app.netlify.com/sites/formkit-openvue/deploys)

## Docs

[Docs](https://sfxcode.github.io/formkit-openvue/)

[Demo/Playground](https://formkit-openvue.netlify.app/)

## Getting Started

Install the latest release of [`@sfxcode/formkit-openvue`](https://www.npmjs.com/package/@sfxcode/formkit-openvue) together with OpenVue:

```bash
pnpm add @sfxcode/formkit-openvue openvue @openvue/themes @openvue/openicons
# or: npm install ... / yarn add ...
```

Set up OpenVue, FormKit and the form inputs in your *main.ts*:

```typescript
import Aura from '@openvue/themes/aura'
import { FormKitOpenVue, useFormInputs } from '@sfxcode/formkit-openvue'
import OpenVue from 'openvue/config'
import { createApp } from 'vue'
import App from './App.vue'
import '@openvue/openicons/openicons.css'
import '@sfxcode/formkit-openvue/dist/style.css'

const app = createApp(App)

// OpenVue with theme
app.use(OpenVue, { theme: { preset: Aura } })

// register the OpenVue components used by the form inputs
const { registerInputs } = useFormInputs()
registerInputs(app)

// FormKit with all OpenVue inputs and outputs (no formkit.config.ts needed)
app.use(FormKitOpenVue)

app.mount('#app')
```

Use the inputs in a FormKit schema (or as `<FormKit type="formInputText" ... />`):

```vue
<script setup lang="ts">
import { ref } from 'vue'

const data = ref({ email: '' })
const schema = [
  { $formkit: 'formInputText', name: 'email', label: 'Email', validation: 'required|email' },
  { $formkit: 'formCheckbox', name: 'newsletter', label: 'Subscribe to the newsletter' },
]
</script>

<template>
  <FormKit v-model="data" type="form">
    <FormKitSchema :schema="schema" :data="data" />
  </FormKit>
</template>
```

See [Usage](#usage) for outputs, i18n and more configuration.

## Nuxt

For Nuxt 4 use the [Nuxt module](https://github.com/sfxcode/formkit-openvue/tree/main/packages/nuxt) `@sfxcode/nuxt-openvue-formkit`: add it (and `@openvue/nuxt-module`) to `modules` and FormKit, all inputs and outputs, the styles and SSR support work without a `formkit.config.ts`.

```ts
export default defineNuxtConfig({
  modules: ['@openvue/nuxt-module', '@sfxcode/nuxt-openvue-formkit'],
})
```

## Usage

### Configuration

Most projects need **no `formkit.config.ts`**. Install the `FormKitOpenVue` plugin and you are done. It registers FormKit, all inputs and outputs, auto-animate, the required asterisk and the multi-step plugin, plus the `de` and `en` locales:

```ts
// main.ts
import { FormKitOpenVue } from '@sfxcode/formkit-openvue'

app.use(FormKitOpenVue)
```

Options are merged over the defaults (your inputs and plugins are appended, your config wins):

```ts
app.use(FormKitOpenVue, {
  locale: 'de',                    // active locale (default 'en')
  locales: { fr },                 // merged over de/en (override single messages, or add a locale)
  autoAnimate: { options: { duration: 150 } }, // or false to disable
  inputs: { myInput },             // your own FormKit inputs
  plugins: [myPlugin],             // appended to the default plugins
  diagnostics: false,              // dev-only warnings for silent no-ops (default true)
  rules: { myRule },               // any other FormKit defaultConfig option (messages, iconLoader, theme, ...)
  config: { rootClasses },         // FormKit node config, same as `defaultConfig({ config })`
})
```

### SSR, Vitest and webpack

The package is ESM-only and ships its components as `.vue` source files, so a bundler has to compile them. Vite client builds, webpack 5 with `vue-loader` and Rspack work out of the box. If Node loads the package directly instead of a bundler (server-side rendering, Vitest), tell the tool to process it:

```ts
// vite.config.ts (SSR)
export default defineConfig({ ssr: { noExternal: ['@sfxcode/formkit-openvue'] } })

// vitest.config.ts
export default defineConfig({ test: { server: { deps: { inline: ['@sfxcode/formkit-openvue'] } } } })

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@sfxcode/formkit-openvue'] } })
```

`require()` is not supported.

### Diagnostics

In development, `FormKitOpenVue` prints a single `console.warn` (prefixed `[formkit-openvue]`, once per message) for failures that would otherwise be silent: an input `type` that is not registered (typo, or missing `FormKitOpenVue` / `inputs`) an unknown option passed to `FormKitOpenVue`, and `rules`, `messages`, `locales`, `inputs`, `plugins`, `icons` or `theme` nested inside `config`, where they do nothing. Nothing is emitted in production builds. Disable with `app.use(FormKitOpenVue, { diagnostics: false })`.

A `formkit.config.ts` is only needed if you want to share custom rules, messages or other FormKit options in one file. Use `createOpenVueFormKitConfig` to get the merged config:

```ts
// formkit.config.ts
import { createOpenVueFormKitConfig } from '@sfxcode/formkit-openvue'

export default createOpenVueFormKitConfig({
  rules: { myRule },
  messages: { en: { validation: { myRule: 'Invalid value' } } },
})
```

```ts
// main.ts
import { defaultConfig, plugin } from '@formkit/vue'
import config from './formkit.config'

app.use(plugin, defaultConfig(config))
```

The previous setup `defaultConfig({ inputs: formInputs })` keeps working unchanged.

Important: output elements depends on vue-i18n to style numbers, dates, ...

## Limitations

Prefixing of the OpenVue component names is not supported.

### Schema Helper Functions

[useFormKitSchema](https://github.com/sfxcode/formkit-openvue/blob/main/src/composables/useFormKitSchema.ts) provide functions to simplify the usage of elements, components, lists, ...

[useInputEditorSchema](https://github.com/sfxcode/formkit-openvue/blob/main/src/composables/useInputEditorSchema.ts) provide functions for a component schema generation builder

### Basic Styling

Basic styling is provided with the [formkit-openvue.scss](https://github.com/sfxcode/formkit-openvue/blob/main/src/sass/formkit-openvue.scss) file or the corresponding css file in the package.

Features:

- Width of all text and dropdown elements is set to 100%
- Error Color by variable (--formkit-error-color)
- Some margins, font sizes ...

You can use it or take it as base for your own styling.

### Extended Styling

- Styling outerClas, innerClass .... is provided by FormKit
- All inputs, outputs are wrapped in a div with a **p-formkit** class
- Most of the OpenVue Input Components have access to class / styles attributes
- PT and PTOptions are available (pass-through API of OpenVue components)
- [Styling](https://formkit-openvue.netlify.app/styling/base) and [PT](https://formkit-openvue.netlify.app/styling/passThrough) demo available
- [Grid](https://formkit-openvue.netlify.app/styling/grid) Demo of the provided grid styling (col-[1-12])

### Samples

Some samples for common tasks are available

- [Repeater](https://formkit-openvue.netlify.app/samples/repeater) Use Repeater composable for using repeating values in your schema
- [Input Editor](https://formkit-openvue.netlify.app/samples/inputEditor) Edit FormKit schema on the based on a provided composable
- [Form Editor](https://formkit-openvue.netlify.app/samples/formEditor) Basic demo as starter to create Forms visually

## Showcases

[Demo Application](https://formkit-openvue.netlify.app/)

## Supported Inputs for OpenVue

- AutoComplete
- CascadeSelect
- Checkbox
- ColorPicker
- DatePicker
- Editor (HTML Editor - if you register the editor component, make sure to import quill)
- InputMask
- InputNumber
- InputOtp
- InputText
- Knob
- Listbox
- MultiSelect
- Password
- RadioButton
- Rating
- Repeater (not an OpenVue component, but provided as helper for repeating groups of inputs)
- Select
- SelectButton
- Slider
- Textarea
- ToggleButton
- ToggleSwitch
- TreeSelect

![](formkit-primevue.png)
