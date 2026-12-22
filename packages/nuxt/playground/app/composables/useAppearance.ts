export type Appearance = 'light' | 'dark' | 'system'

// OpenVue's dark mode is the `.p-dark` class on <html> (`darkModeSelector` in nuxt.config.ts)
export function useAppearance() {
  const appearance = useCookie<Appearance>('appearance', {
    default: () => 'system',
  })
  // read before hydration in the browser, so `htmlAttrs` keeps the `p-dark` the head script set (no light flash);
  // only the <html> class depends on it, which is not part of the hydrated tree
  const prefersDark = () => import.meta.client && window.matchMedia('(prefers-color-scheme: dark)').matches
  const systemDark = ref(prefersDark())

  const isDark = computed(() => appearance.value === 'dark' || (appearance.value === 'system' && systemDark.value))

  // on the server only an explicit choice is known; `system` is resolved in the browser
  useHead({
    htmlAttrs: {
      class: computed(() => (isDark.value ? 'p-dark' : '')),
    },
  })

  // before paint: apply `p-dark` for a stored `dark` or a `system` choice on a dark OS (avoids a light flash)
  useHead({
    script: [
      {
        innerHTML: `(function(){try{var m=document.cookie.match(/(?:^|; )appearance=([^;]*)/);var a=m?decodeURIComponent(m[1]):'system';if(a==='dark'||(a==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('p-dark')}catch(e){}})()`,
        tagPosition: 'head',
      },
    ],
  })

  onMounted(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = query.matches
    query.addEventListener('change', event => systemDark.value = event.matches)
  })

  return { appearance, isDark }
}
