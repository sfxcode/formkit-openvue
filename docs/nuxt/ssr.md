# SSR and requirements

## SSR

The module adds `@sfxcode/formkit-openvue` to `build.transpile` (the library ships `.vue` sources). FormKit's generated input ids are reset after every server render, so sequential renders get identical ids (the counter is process-wide: concurrent renders can interleave). Server rendering is covered by a test that renders the playground without a `formkit.config.ts`.

## Requirements

Nuxt 4.1 or later (`moduleDependencies`). Peer dependencies: `nuxt`, `vue` and `openvue`.

`@openvue/nuxt-module` pins `openvue` to an exact version (1.2.0): keep both in lockstep, e.g. with `pnpm.overrides` (`"openvue": "1.2.0"`), or two copies get installed.

## Why not `@formkit/nuxt`?

This module installs FormKit's Vue plugin (`@formkit/vue`) itself in a runtime plugin and needs no extra module. `FormKit` and `FormKitSchema` are registered as components by this module, so do not add `@formkit/nuxt` alongside it: the module logs an error and skips itself when it finds it.
