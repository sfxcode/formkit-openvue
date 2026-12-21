<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { ColorPickerProps } from 'openvue/colorpicker'

import type { PropType } from 'vue'
import { useFormKitInput } from '../composables'

export interface FormColorPickerProps {
  defaultColor?: ColorPickerProps['defaultColor']
  inline?: ColorPickerProps['inline']
  format?: ColorPickerProps['format']
  pt?: ColorPickerProps['pt']
  ptOptions?: ColorPickerProps['ptOptions']
  unstyled?: ColorPickerProps['unstyled']
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormColorPickerProps>,
    required: true,
  },
})

const { unstyled, handleBlur, handleChange, modelValue } = useFormKitInput(props.context)

// Blur only when focus really leaves the picker (not when it moves inside it).
function handleFocusOut(event: FocusEvent) {
  const root = event.currentTarget as HTMLElement | null
  if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget))
    return
  handleBlur(event)
}
</script>

<template>
  <div class="p-formkit" @focusout="handleFocusOut">
    <ColorPicker
      v-model="modelValue"
      v-bind="context?.attrs"
      :disabled="!!context?.disabled"
      :readonly="context?.attrs.readonly ?? false"
      :style="context?.attrs.style"
      :panel-class="context?.attrs.class"
      :tabindex="context?.attrs.tabindex"
      :aria-label="context?.attrs.ariaLabel"
      :aria-labelledby="context?.attrs.ariaLabelledby"
      :default-color="context.defaultColor ?? 'ff0000'"
      :inline="context.inline ?? false"
      :format="context.format"
      :pt="context.pt"
      :pt-options="context.ptOptions"
      :unstyled="unstyled"
      @change="handleChange"
    />
  </div>
</template>
