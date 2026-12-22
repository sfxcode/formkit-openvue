# Installation

::: warning Breaking change
`@openvue/nuxt-module` and `@openvue/themes` are dependencies of this module (no longer peer or separate installs). Nuxt 4.1 or later is required and `@openvue/nuxt-module` must be removed from `modules`. The default theme is Aura: remove your own `primevue` theme block or set `theme: false`.
:::

```bash
pnpm add @sfxcode/nuxt-openvue-formkit openvue
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@sfxcode/nuxt-openvue-formkit'],
})
```

`@openvue/nuxt-module` (OpenVue's own Nuxt module, config key `primevue`) and `@openvue/themes` are installed and registered for you (Nuxt `moduleDependencies`). Do not add `@openvue/nuxt-module` to `modules`.

That is all: `<FormKit type="formInputText" name="email" />`, `formOutputText`, `formRepeater`, `<FormKitDataEdit :columns="2" />` and the rest work in pages and components.

## What the module does

- Registers `FormKit`, `FormKitSchema`, `FormKitMessages`, `FormKitSummary`, `FormKitDataEdit` and `FormKitDataView`.
- Auto-imports the public composables (`useFormInputs`, `useFormKitSchema`, `useInputEditor`, `useInputEditorSchema`, and the deprecated `useFormKitRepeater`).
- Adds the stylesheets (`@sfxcode/formkit-openvue/dist/style.css`, `@openvue/openicons`, FormKit multi-step CSS).
- Registers the OpenVue components the inputs render, without overriding components you already registered, so you do not need to exclude them from the auto import.
- Installs a minimal `vue-i18n` (needed by the outputs) when your app has none.

## Theme

The Aura theme (dark mode selector `.p-dark`) is applied by default. Pick another preset or selector with the `theme` option, or set `theme: false` to configure the theme yourself:

```ts
export default defineNuxtConfig({
  formkitOpenVue: {
    // aura | lara | nora | material | nide; darkModeSelector: false for none
    theme: { preset: 'lara', darkModeSelector: '.my-dark' },
  },
})
```

The module only passes defaults to `@openvue/nuxt-module`: whatever you set under `primevue` wins. If the app sets its own theme (`primevue.importTheme`, `primevue.options.theme` or `primevue.options.unstyled`), the default theme is not applied. `primevue: false` disables OpenVue's own config.
