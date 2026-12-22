<script setup lang="ts">
const { t, locale } = useAppMessages()
const { appearance } = useAppearance()

// OpenVue SelectButtons (registered globally by the module)
const appearances = computed(() => (['light', 'dark', 'system'] as const).map(mode => ({
  label: t(`app.${mode}`),
  value: mode,
})))
const languages = [
  { label: 'English', value: 'en' },
  { label: 'Deutsch', value: 'de' },
  { label: 'Français', value: 'fr' },
]
</script>

<template>
  <div class="playground">
    <header class="toolbar">
      <SelectButton
        v-model="appearance"
        :options="appearances"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        :aria-label="t('app.appearance')"
        data-testid="appearance"
      />
      <SelectButton
        v-model="locale"
        :options="languages"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        :aria-label="t('app.language')"
        data-testid="language"
      />
    </header>
    <nav class="nav">
      <NuxtLink to="/">
        {{ t('app.features') }}
      </NuxtLink>
      <NuxtLink to="/formkit">
        {{ t('app.dataEdit') }}
      </NuxtLink>
    </nav>
    <NuxtPage />
  </div>
</template>

<style>
.playground { padding: 1rem; }
.toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1rem; }
.nav { display: flex; gap: 1rem; margin-bottom: 1rem; }
html.p-dark body { background: #18181b; color: #f4f4f5; }
html.p-dark a { color: #7dd3fc; }
</style>
