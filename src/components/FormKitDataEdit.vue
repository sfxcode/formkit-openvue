<script setup lang='ts'>
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { PropType } from 'vue'
import { getNode } from '@formkit/core'
import { FormKit, FormKitMessages, FormKitSchema, useFormKitContextById } from '@formkit/vue'
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { clonePlain } from '../utils/clonePlain'
import { columnsFormClass, isValidColumns } from '../utils/columnsClass'
import { isEqual } from '../utils/isEqual'
import { resetForm } from '../utils/resetForm'
import FormKitDataDebug from './FormKitDataDebug.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  id: {
    type: String,
    default: '',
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
  // opt-in responsive grid (1-4 columns) that follows the component's own width (container query)
  columns: {
    type: Number as PropType<1 | 2 | 3 | 4>,
    default: undefined,
    validator: isValidColumns,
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

// `data` is one-way: the form edits a copy, so the parent's object keeps its value until the parent takes
// the saved data. `v-model` is the live two-way binding.
if (props.data) {
  formData.value = clonePlain(props.data)
}

const formSchema = ref(props.schema)

// Watch for changes to props and update internal refs
watch(() => props.schema, (newSchema) => {
  formSchema.value = newSchema
}, { deep: true })

// A default id per instance: forms that share an id would reset, compare and look each other up
const formId = props.id || useId()

const context = useFormKitContextById(formId)

// FormKit adds an internal `slots` entry to a form's value; it is not user data
function withoutSlots(value: any) {
  if (!value || typeof value !== 'object')
    return value
  const { slots: _slots, ...rest } = value
  return rest
}

// The value the form is compared with and reverted to: the value it has once it has settled after
// loading, then the value of the last save. Not the initial data: a field with a default `value` or
// one that coerces its value (a number input) changes the form value after it was created, and the form
// would be dirty before anyone touched it.
const baseline = ref<unknown>(undefined)
const hasBaseline = ref(false)

async function captureBaseline() {
  await nextTick()
  await getNode(formId)?.settled
  baseline.value = clonePlain(withoutSlots(context.value?.value))
  hasBaseline.value = true
}

watch(() => props.data, (newData) => {
  // data the form already shows (a parent that took the saved data) is not new
  if (!newData || isEqual(withoutSlots(newData), withoutSlots(formData.value)))
    return
  formData.value = clonePlain(newData)
  hasBaseline.value = false
  captureBaseline()
}, { deep: true })

onMounted(captureBaseline)

// FormKitSchema adds its own `slots` entry to the data it gets, so it gets a copy and the form data stays clean
const schemaData = computed(() => ({ ...formData.value }))

const isDirty = computed(() => {
  if (!hasBaseline.value || !context.value)
    return false
  return !isEqual(withoutSlots(context.value.value), baseline.value)
})

function handleSave() {
  baseline.value = clonePlain(withoutSlots(context.value?.value))
  hasBaseline.value = true
  emit('dataSaved', clonePlain(withoutSlots(formData.value)))
}

// Puts the form back to its baseline, see above.
function revert() {
  if (hasBaseline.value)
    resetForm(formId, clonePlain(baseline.value))
  else
    resetForm(formId)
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
  <div :class="columns ? 'p-formkit-columns-container' : 'p-formkit-contents'">
    <FormKit
      :id="formId"
      v-bind="$attrs"
      v-model="formData"
      :actions-class="actionsClass"
      :form-class="`p-formkit-data-edit ${columnsFormClass(columns)} ${formClass}`.replace(/\s+/g, ' ').trim()"
      type="form"
      @submit="handleSave"
    >
      <template #default>
        <FormKitSchema v-if="formSchema" :schema="formSchema" :data="schemaData" />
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
          <Button v-if="showReset" v-show="isDirty" type="reset" :icon="resetIcon" :label="resetLabel" :class="resetClass" :severity="resetSeverity" @click="handleReset" />
          <Button :icon="submitIcon" type="submit" :label="submitLabel" :class="submitClass" :severity="submitSeverity" @submit="handleSave" />
        </slot>
      </template>
    </FormKit>
  </div>
</template>

<style scoped>

</style>
