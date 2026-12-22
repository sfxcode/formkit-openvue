<script setup lang="ts">
const { t, locale } = useAppMessages()
const { appearance } = useAppearance()

const appearances = ['light', 'dark', 'system'] as const
const languages = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
]
</script>

<template>
  <div class="playground">
    <header class="toolbar">
      <div role="radiogroup" :aria-label="t('app.appearance')" data-testid="appearance">
        <label v-for="mode in appearances" :key="mode">
          <input v-model="appearance" type="radio" name="appearance" :value="mode">
          {{ t(`app.${mode}`) }}
        </label>
      </div>
      <label>
        {{ t('app.language') }}
        <select v-model="locale" data-testid="language">
          <option v-for="language in languages" :key="language.code" :value="language.code">
            {{ language.label }}
          </option>
        </select>
      </label>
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
.toolbar label { margin-right: 0.75rem; }
.nav { display: flex; gap: 1rem; margin-bottom: 1rem; }
html.p-dark body { background: #18181b; color: #f4f4f5; }
html.p-dark a { color: #7dd3fc; }
</style>
