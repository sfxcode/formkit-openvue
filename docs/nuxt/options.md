# Options

Configured under `formkitOpenVue` in `nuxt.config.ts`.

| Option           | Type                                    | Default                                           | Description |
|------------------|-----------------------------------------|---------------------------------------------------|-------------|
| `autoRegister`   | `boolean`                               | `true`                                            | Install FormKit with all inputs, outputs and plugins, merged under your `formkit.config.ts`. Off: wire it up yourself. |
| `locales`        | `string[]`                              | `[]`                                              | More `@formkit/i18n` locales (`['fr', 'zh']`); `de` and `en` are built in. |
| `locale`         | `string`                                | `'en'`                                            | Seeds the generated FormKit config and the fallback i18n. With `@nuxtjs/i18n` its locale wins at plugin time. |
| `syncLocale`     | `boolean`                               | `true`                                            | Follow the app's vue-i18n locale with FormKit and OpenVue. |
| `openvueLocales` | `Record<string, Record<string, any>>`   | `{}`                                              | OpenVue strings by locale code, laid over the built-in `de` and `fr` presets (JSON only). |
| `autoAnimate`    | `boolean \| { options, targets }`       | `true`                                            | `false` disables, an object customizes (as in the library). |
| `diagnostics`    | `boolean`                               | `true`                                            | Dev-only warnings for silent failures. |
| `inputs`         | `Record<string, string>`                | `{}`                                              | Your own inputs by type name: path of a module whose default export is the `createInput()` definition. |
| `plugins`        | `string[]`                              | `[]`                                              | Your own FormKit plugins: paths of modules whose default export is the plugin function. |
| `css`            | `boolean`                               | `true`                                            | Add the library, icon and multi-step stylesheets. |
| `theme`          | `false \| { preset, darkModeSelector }` | `{ preset: 'aura', darkModeSelector: '.p-dark' }` | OpenVue theme handed to `@openvue/nuxt-module`. `false`: bring your own. |
