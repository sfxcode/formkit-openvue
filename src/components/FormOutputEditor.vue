<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed, onMounted, ref, watchEffect } from 'vue'
import { underlineToHtml } from '../utils/markdownUnderline'

export interface FormKitOutputEditorProps {
  /** Format of the stored value: `html` (openvue Editor, default), `markdown` or `json`. */
  contentType?: 'html' | 'markdown' | 'json'
  /** DOMPurify options, merged over the safe defaults. */
  sanitizeOptions?: Record<string, unknown>
  /** Spaces used to indent the json output. */
  jsonIndent?: number
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputEditorProps>,
    required: true,
  },
})

const contentType = computed(() => props.context?.contentType ?? 'html')

const jsonText = computed(() => {
  const value = props.context?._value
  if (value === undefined || value === null || value === '')
    return ''
  try {
    const parsed = typeof value === 'string'
      ? JSON.parse(value)
      : value
    return JSON.stringify(parsed, null, props.context?.jsonIndent ?? 2)
  }
  catch {
    return String(value)
  }
})

const textValue = computed(() => {
  const value = props.context?._value
  return typeof value === 'string'
    ? value
    : ''
})

// The heavy parts (DOMPurify, marked) are loaded on first use only.
const safeHtml = ref('')
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

let run = 0
watchEffect(async () => {
  const type = contentType.value
  const text = textValue.value
  const options = props.context?.sanitizeOptions
  if (!mounted.value || type === 'json' || !text) {
    safeHtml.value = ''
    return
  }
  const current = ++run
  const { sanitizeHtml } = await import('../utils/sanitizeHtml')
  let html = text
  if (type === 'markdown') {
    const { marked } = await import('marked')
    html = await marked.parse(underlineToHtml(text), { async: true, gfm: true })
  }
  const result = sanitizeHtml(html, options)
  if (current === run)
    safeHtml.value = result
})
</script>

<template>
  <div :id="context?.id" class="p-formkit p-output-editor" :class="context?.attrs?.class" :style="context?.attrs?.style">
    <pre v-if="contentType === 'json'" class="p-output-editor-json">{{ jsonText }}</pre>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-else class="p-output-editor-content" v-html="safeHtml" />
  </div>
</template>
