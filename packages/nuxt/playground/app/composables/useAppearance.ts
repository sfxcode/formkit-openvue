export type Appearance = 'light' | 'dark' | 'system'

// OpenVue's dark mode is the `.p-dark` class on <html> (`darkModeSelector` in nuxt.config.ts)
export function useAppearance() {
  const appearance = useCookie<Appearance>('appearance', {
    default: () => 'system',
  })
  const systemDark = ref(false)

  const isDark = computed(() => appearance.value === 'dark' || (appearance.value === 'system' && systemDark.value))

  // on the server only an explicit choice is known; `system` is resolved in the browser
  useHead({
    htmlAttrs: {
      class: computed(() => (isDark.value ? 'p-dark' : '')),
    },
  })

  onMounted(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = query.matches
    query.addEventListener('change', event => systemDark.value = event.matches)
  })

  return { appearance, isDark }
}
