<script setup lang='ts'>
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { PropType } from 'vue'

import { FormKit, FormKitSchema } from '@formkit/vue'
import { ref, watch } from 'vue'
import { clonePlain } from '../utils/clonePlain'
import { isEqual } from '../utils/isEqual'
import FormKitDataDebug from './FormKitDataDebug.vue'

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
  <FormKit
    v-model="formData"
    :actions="false"
    :form-class="`p-formkit-data-view ${formClass}`"
    class="p-formkit-data-view"
    type="form"
  >
    <FormKitSchema v-if="schema" :schema="formSchema" :data="formData" />
    <slot />
    <FormKitDataDebug v-if="debugData" :data="formData" header="Debug Mode - Data" />
    <FormKitDataDebug v-if="debugSchema" :data="formSchema" header="Debug Mode - Schema" />
  </FormKit>
</template>

<style scoped>

</style>
