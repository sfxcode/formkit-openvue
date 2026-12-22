<script setup lang="ts">
const { t, locale } = useAppMessages()
const { appearance } = useAppearance()

// the language is kept in a cookie so the server renders the chosen one; `en` is the default
const localeCookie = useCookie<string>('locale', {
  default: () => 'en',
})
if (['en', 'de', 'fr'].includes(localeCookie.value))
  locale.value = localeCookie.value
watch(locale, value => localeCookie.value = value)

useHead({
  title: () => t('app.pageTitle'),
  htmlAttrs: {
    lang: () => locale.value,
  },
})

// OpenVue SelectButtons (registered globally by the module)
const appearances = computed(() => (['light', 'dark', 'system'] as const).map(mode => ({
  label: t(`app.${mode}`),
  value: mode,
  icon: { light: 'oi oi-sun', dark: 'oi oi-moon', system: 'oi oi-desktop' }[mode],
})))
const languages = [
  { label: 'English', value: 'en' },
  { label: 'Deutsch', value: 'de' },
  { label: 'Français', value: 'fr' },
]
</script>

<template>
  <div class="playground">
    <header class="site-header">
      <div class="site-header-inner container">
        <div class="site-left">
          <NuxtLink to="/" class="brand">
            nuxt-openvue-formkit
          </NuxtLink>
          <Tag value="Nuxt 4" severity="secondary" />
          <nav class="nav">
            <NuxtLink to="/">
              {{ t('app.features') }}
            </NuxtLink>
            <NuxtLink to="/formkit">
              {{ t('app.dataEdit') }}
            </NuxtLink>
          </nav>
        </div>
        <div class="site-right">
          <SelectButton
            v-model="appearance"
            :options="appearances"
            option-label="label"
            option-value="value"
            :allow-empty="false"
            size="small"
            :aria-label="t('app.appearance')"
            data-testid="appearance"
          >
            <template #option="{ option }">
              <span :class="option.icon" aria-hidden="true" />
              <span>{{ option.label }}</span>
            </template>
          </SelectButton>
          <span class="oi oi-globe muted" aria-hidden="true" />
          <SelectButton
            v-model="locale"
            :options="languages"
            option-label="label"
            option-value="value"
            :allow-empty="false"
            size="small"
            :aria-label="t('app.language')"
            data-testid="language"
          />
        </div>
      </div>
    </header>
    <main class="container main">
      <NuxtPage />
    </main>
    <footer class="container site-footer muted">
      <span>{{ t('app.footer') }}</span>
      <NuxtLink to="/formkit">
        {{ t('app.dataEdit') }}
      </NuxtLink>
    </footer>
  </div>
</template>

<style>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--p-content-background) 85%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--p-content-border-color);
}
.site-header-inner { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem 1.5rem; min-height: var(--header-height, 3.5rem); }
.site-left, .site-right { display: flex; align-items: center; gap: 0.75rem; }
.brand { font-weight: 700; color: var(--p-text-color) !important; text-decoration: none; }
.nav { display: flex; gap: 1.25rem; margin-left: 0.75rem; }
.playground .nav a {
  color: var(--p-text-muted-color);
  text-decoration: none;
  padding: 0.25rem 0;
  border-bottom: 2px solid transparent;
}
.playground .nav a:hover,
.playground .nav a.router-link-exact-active { color: var(--p-text-color); border-bottom-color: var(--p-primary-color); }
.site-right .p-togglebutton-content { display: inline-flex; align-items: center; gap: 0.4rem; }
.main { padding-block: 2rem 3rem; display: flex; flex-direction: column; gap: 3rem; }
.site-footer { display: flex; justify-content: space-between; gap: 1rem; padding-block: 1.5rem; border-top: 1px solid var(--p-content-border-color); }
@media (max-width: 767px) {
  .site-header-inner { flex-wrap: wrap; padding-block: 0.5rem; }
  .site-left, .site-right { flex-wrap: wrap; }
}
</style>
