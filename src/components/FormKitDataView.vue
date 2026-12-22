<script setup lang='ts'>
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { PropType } from 'vue'

import { FormKit, FormKitSchema } from '@formkit/vue'
import { ref, watch } from 'vue'
import { clonePlain } from '../utils/clonePlain'
import { columnsFormClass, isValidColumns } from '../utils/columnsClass'
import { isEqual } from '../utils/isEqual'
import FormKitDataDebug from './FormKitDataDebug.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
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
  debugData: {
    type: Boolean,
    default: false,
  },
  debugSchema: {
    type: Boolean,
    default: false,
  },
})

const formSchema = ref(props.schema)

const formData = defineModel<any>()

// Watch for changes to props and update internal refs
watch(() => props.schema, (newSchema) => {
  formSchema.value = newSchema
}, { deep: true })

watch(() => props.data, (newData) => {
  // the view works on a copy: the caller's object is never mutated (FormKitSchema adds a `slots` entry)
  if (newData && !isEqual(newData, formData.value)) {
    formData.value = clonePlain(newData)
  }
}, { deep: true })

if (props.data) {
  formData.value = clonePlain(props.data)
}
</script>

<template>
  <div :class="columns ? 'p-formkit-columns-container' : 'p-formkit-contents'">
    <FormKit
      v-bind="$attrs"
      v-model="formData"
      :actions="false"
      :form-class="`p-formkit-data-view ${columnsFormClass(columns)} ${formClass}`.replace(/\s+/g, ' ').trim()"
      class="p-formkit-data-view"
      type="form"
    >
      <FormKitSchema v-if="schema" :schema="formSchema" :data="formData" />
      <slot />
      <FormKitDataDebug v-if="debugData" :data="formData" header="Debug Mode - Data" />
      <FormKitDataDebug v-if="debugSchema" :data="formSchema" header="Debug Mode - Schema" />
    </FormKit>
  </div>
</template>

<style scoped>

</style>
