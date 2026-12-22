Getting Started

## Installation steps

### Install depenendencies

```sh
$ pnpm add -D @sfxcode/formkit-openvue
```

### OpenVue

Make sure all components of OpenVue you want to use are enabled in your configuration.

### Formkit Config

Most projects need **no `formkit.config.ts`**. Install the `FormKitOpenVue` plugin and you are done. It registers FormKit, all inputs and outputs, auto-animate, the required asterisk and the multi-step plugin, plus the `de` and `en` locales:

```ts
// main.ts
import { FormKitOpenVue } from '@sfxcode/formkit-openvue'

app.use(FormKitOpenVue)
```

Options are merged over the defaults (your inputs and plugins are appended, your config wins):

```ts
app.use(FormKitOpenVue, {
  locale: 'de', // active locale (default 'en')
  locales: { fr }, // merged over de/en (override single messages, or add a locale)
  autoAnimate: {
    options: { duration: 150 }
  }, // or false to disable
  inputs: { myInput }, // your own FormKit inputs
  plugins: [myPlugin], // appended to the default plugins
  rules: { myRule }, // any other FormKit defaultConfig option (messages, iconLoader, theme, ...)
  config: { rootClasses }, // FormKit node config, same as `defaultConfig({ config })`
})
```

A `formkit.config.ts` is only needed if you want to share custom rules, messages or other FormKit options in one file. Use `createOpenVueFormKitConfig` to get the merged config:

```ts
// formkit.config.ts
import { createOpenVueFormKitConfig } from '@sfxcode/formkit-openvue'

export default createOpenVueFormKitConfig({
  rules: { myRule },
  messages: {
    en: {
      validation: { myRule: 'Invalid value' }
    }
  },
})
```

```ts
// main.ts
import { defaultConfig, plugin } from '@formkit/vue'
import config from './formkit.config'

app.use(plugin, defaultConfig(config))
```

### SSR, Vitest and webpack

The package is ESM-only and ships its components as `.vue` source files, so a bundler has to compile them. Vite client builds, webpack 5 with `vue-loader` and Rspack work out of the box. If Node loads the package directly instead of a bundler (server-side rendering, Vitest), tell the tool to process it:

```ts
// vite.config.ts (SSR)
export default defineConfig({
  ssr: {
    noExternal: ['@sfxcode/formkit-openvue']
  }
})

// vitest.config.ts
export default defineConfig({
  test: {
    server: {
      deps: {
        inline: ['@sfxcode/formkit-openvue']
      }
    }
  }
})

// nuxt.config.ts
export default defineNuxtConfig({
  build: {
    transpile: ['@sfxcode/formkit-openvue']
  }
})
```

`require()` is not supported.

### Nuxt

For Nuxt 4 use the module `@sfxcode/nuxt-openvue-formkit` (see `packages/nuxt` in the repository). It needs no `formkit.config.ts` and installs `@openvue/nuxt-module` and the Aura theme itself (Nuxt 4.1 or later; `theme` option, `theme: false` to bring your own):

```ts
export default defineNuxtConfig({
  modules: ['@sfxcode/nuxt-openvue-formkit'],
})
```

### Diagnostics

In development, `FormKitOpenVue` prints a single `console.warn` (prefixed `[formkit-openvue]`, once per message) for failures that would otherwise be silent: an input `type` that is not registered (typo, or missing `FormKitOpenVue` / `inputs`) an unknown option passed to `FormKitOpenVue`, and `rules`, `messages`, `locales`, `inputs`, `plugins`, `icons` or `theme` nested inside `config`, where they do nothing. Nothing is emitted in production builds. Disable with `app.use(FormKitOpenVue, { diagnostics: false })`.

The previous setup `defaultConfig({ inputs: formInputs })` keeps working unchanged.

## Usage

### Example

This example takes parts of the FormKit validation demo and replace the formkit library elements with the one found in this framework.

The working version can be found at the [formkit-openvue-demo](https://formkit-openvue.netlify.app/). There are also some samples for all wrapped OpenVue form elements.

```vue
<script setup lang='ts'>
import { reactive, ref } from 'vue'

const options = [
  { label: 'Every page load', value: 'refresh' },
  { label: 'Ever hour', value: 'hourly' },
  { label: 'Every day', value: 'daily' },
]

const schema = reactive(
  [
    {
      $el: 'h2',
      children: ['Register ', '$email'],
    },
    {
      $el: 'h3',
      children: 'Header Text H3',
    },
    {
      $formkit: 'formInputText',
      name: 'email',
      label: 'Email',
      help: 'This will be used for your account.',
      validation: 'required|email',
    },
    {
      $formkit: 'formTextarea',
      name: 'myText',
      label: 'Text',
      validation: '',
      rows: '3',
    },
    {
      $formkit: 'formInputText',
      name: 'password',
      label: 'Password',
      help: 'Enter your new password.',
      validation: 'required|length:5,16',
    },
    {
      $formkit: 'formInputText',
      name: 'password_confirm',
      label: 'Confirm password',
      help: 'Enter your new password again.',
      validation: 'required|confirm',
      validationLabel: 'password confirmation',
    },
    {
      $formkit: 'formCheckbox',
      name: 'eu_citizen',
      id: 'eu',
      label: 'Are you a european citizen?',
    },
    {
      $formkit: 'formDropdown',
      if: '$get(eu).value', // 👀 Oooo, conditionals!
      name: 'cookie_notice',
      label: 'Cookie notice frequency',
      optionLabel: 'label',
      optionValue: 'value',
      options,
      help: 'How often should we display a cookie notice?',
    },
  ],
)

const data = ref({ email: 'tom@sfxcode.com' })

async function submitHandler() {
  await new Promise(resolve => setTimeout(resolve, 1000))
}
</script>

<template>
  <div class="max-w-xl">
    <div class="myFormkit">
      <FormKit
        id="form"
        v-model="data"
        type="form"
        :submit-attrs="{
          inputClass: 'p-button p-component',
        }"
        @submit="submitHandler"
      >
        <FormKitSchema :schema="schema" :data="data" />
      </FormKit>
    </div>
    <h4>Data</h4>
    <pre>{{ data }}</pre>
  </div>
</template>
```
