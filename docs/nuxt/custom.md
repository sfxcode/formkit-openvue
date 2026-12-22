# Custom inputs and plugins

Functions cannot live in `nuxt.config.ts`, so inputs and plugins are paths (aliases like `~` work):

```ts
export default defineNuxtConfig({
  formkitOpenVue: {
    inputs: { counter: '~/formkit/counter' }, // export default createInput(...)
    plugins: ['~/formkit/trimPlugin'], // export default (node) => { ... }
  },
})
```

## formkit.config.ts

You do not need one. If `formkit.config.ts` exists in the project root it is merged over the defaults:

- `inputs`, `rules`, `config` and `icons` are merged (yours win),
- `locales` and `messages` are merged per locale and section,
- `plugins` are appended,
- every other option is yours.

It may export an object or a function. `null` or `undefined` locale entries are skipped, they never remove a built-in locale. `autoAnimate` and `diagnostics` are module options and are ignored (with a dev warning) in `formkit.config.ts`.

::: warning
Do not wrap `createOpenVueFormKitConfig()` in it: the module already does that, and plugins would be installed twice.
:::
