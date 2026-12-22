import { computed } from 'vue'

export function useFormKitSection(context: any) {
  const hasPrefix = computed(() => {
    return Boolean(context?.prefix?.length > 0)
  })

  const hasPrefixIcon = computed(() => {
    return Boolean(context?.iconPrefix?.length > 0)
  })

  const hasSuffixIcon = computed(() => {
    return Boolean(context?.iconSuffix?.length > 0)
  })

  const hasSuffix = computed(() => {
    return Boolean(context?.suffix?.length > 0)
  })

  // Derived from the FormKit node id, which is the same on the server and in the browser:
  // a random id never hydrates. The random fallback is only for a context without an id.
  function generateId() {
    if (context?.id)
      return `${context.id}-input`
    return typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2)
  }

  return {
    generateId,
    hasPrefix,
    hasPrefixIcon,
    hasSuffix,
    hasSuffixIcon,
  }
}
