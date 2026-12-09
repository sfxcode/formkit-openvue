<script setup lang='ts'>
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { PropType } from 'vue'
import { getNode } from '@formkit/core'
import { FormKit, FormKitMessages, FormKitSchema, useFormKitContextById } from '@formkit/vue'
import { computed, ref, watch } from 'vue'
import { clonePlain } from '../utils/clonePlain'
import { isEqual } from '../utils/isEqual'
import { resetForm } from '../utils/resetForm'
import FormKitDataDebug from './FormKitDataDebug.vue'

const props = defineProps({
  id: {
    type: String,
    default: 'formkit_form',
  },
  data: {
    type: Object,
    default: null,
  },
  schema: {
    type: Object as PropType<FormKitSchemaDefinition>,
    default: null,
  },
  formClass: {
    type: String,
    default: '',
  },
  actionsClass: {
    type: String,
    default: '',
  },
  submitSeverity: {
    type: String,
    default: '',
  },
  submitClass: {
    type: String,
    default: '',
  },
  submitLabel: {
    type: String,
    default: 'Save',
  },
  submitIcon: {
    type: String,
    default: '',
  },
  showReset: {
    type: Boolean,
    default: false,
  },
  resetSeverity: {
    type: String,
    default: 'secondary',
  },
  resetLabel: {
    type: String,
    default: 'Reset',
  },
  resetClass: {
    type: String,
    default: '',
  },
  resetIcon: {
    type: String,
    default: '',
  },
  showCancel: {
    type: Boolean,
    default: false,
  },
  cancelSeverity: {
    type: String,
    default: 'secondary',
  },
  cancelVariant: {
    type: String,
    default: 'outlined',
  },
  cancelLabel: {
    type: String,
    default: 'Cancel',
  },
  cancelClass: {
    type: String,
    default: '',
  },
  cancelIcon: {
    type: String,
    default: '',
  },
  showDirtyBadge: {
    type: Boolean,
    default: false,
  },
  dirtyLabel: {
    type: String,
    default: 'Unsaved changes',
  },
  dirtyBadgeClass: {
    type: String,
    default: '',
  },
  debugData: {
    type: Boolean,
    default: false,
  },
  debugSchema: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['dataSaved', 'onReset', 'onCancel'])

const formData = defineModel<any>()

if (props.data) {
  formData.value = props.data
}

const formSchema = ref(props.schema)

// Watch for changes to props and update internal refs
watch(() => props.schema, (newSchema) => {
  formSchema.value = newSchema
}, { deep: true })

watch(() => props.data, (newData) => {
  if (newData && newData !== formData.value) {
    formData.value = newData
  }
}, { deep: true })

const context = useFormKitContextById(props.id)
// the value of the last save; until then the form is compared with, and reverted to, its initial value
const savedValue = ref<unknown>(undefined)
const hasSaved = ref(false)

// FormKit adds an internal `slots` entry to a form's value; it is not user data
function withoutSlots(value: any) {
  if (!value || typeof value !== 'object')
    return value
  const { slots: _slots, ...rest } = value
  return rest
}

const isDirty = computed(() => {
  const node = getNode(props.id)
  if (!node || !context.value)
    return false
  return !isEqual(withoutSlots(context.value.value), withoutSlots(hasSaved.value ? savedValue.value : node.props.initial))
})

function handleSave() {
  savedValue.value = clonePlain(withoutSlots(context.value?.value))
  hasSaved.value = true
  emit('dataSaved', formData.value)
}

// Puts the form back to its last saved value, or to its initial value before the first save.
function revert() {
  resetForm(props.id, hasSaved.value
    ? clonePlain(savedValue.value)
    : undefined)
}

function handleReset() {
  revert()
  emit('onReset')
}

function handleCancel() {
  revert()
  emit('onCancel')
}
</script>

<template>
  <FormKit
    :id="id"
    v-model="formData"
    :actions-class="actionsClass"
    :form-class="`p-formkit-data-edit ${formClass}`"
    type="form"
    @submit="handleSave"
  >
    <template #default>
      <FormKitSchema v-if="formSchema" :schema="formSchema" :data="formData" />
      <slot />
      <FormKitDataDebug v-if="debugData" :data="formData" header="Debug Mode - Data" />
      <FormKitDataDebug v-if="debugSchema" :data="formSchema" header="Debug Mode - Schema" />
    </template>
    <template #messages>
      <slot name="messages">
        <FormKitMessages class="p-formkit-data-edit-messages" />
      </slot>
    </template>
    <template #submit>
      <slot name="submit">
        <span v-if="showDirtyBadge && isDirty" role="status" class="formkit-dirty-badge" :class="dirtyBadgeClass">{{ dirtyLabel }}</span>
        <Button v-if="showCancel" type="button" :icon="cancelIcon" :label="cancelLabel" :class="cancelClass" :severity="cancelSeverity" :variant="cancelVariant || undefined" @click="handleCancel" />
        <Button v-if="showReset" type="reset" :icon="resetIcon" :label="resetLabel" :class="resetClass" :severity="resetSeverity" @click="handleReset" />
        <Button :icon="submitIcon" type="submit" :label="submitLabel" :class="submitClass" :severity="submitSeverity" @submit="handleSave" />
      </slot>
    </template>
  </FormKit>
</template>

<style scoped>

</style>
