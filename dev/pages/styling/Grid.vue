<script setup lang='ts'>
import { FormKitDataEdit, FormKitDataView } from 'my-library-components'
import { useFormCancel } from '../../composables/formCancel'

const cancelHandler = useFormCancel()

const schema
  = [
    {
      $formkit: 'formInputText',
      name: 'name',
      label: 'col-8',
      help: 'Required.',
      validation: 'required',
      outerClass: 'col-8',
    },
    {
      $formkit: 'formInputText',
      name: 'name2',
      label: 'col-4',
      outerClass: 'col-4',
    },
    {
      $formkit: 'formInputNumber',
      name: 'name3',
      label: 'col-4',
      outerClass: 'col-4',

    },

  ]

const outputSchema
  = [
    {
      $formkit: 'formOutputText',
      name: 'name',
      label: 'col-9',
      help: 'Required.',
      validation: 'required',
      outerClass: 'col-9',
    },
    {
      $formkit: 'formOutputText',
      name: 'name2',
      label: 'col-4',
      outerClass: 'col-4',
    },
    {
      $formkit: 'formOutputNumber',
      name: 'name3',
      label: 'col-4',
      outerClass: 'col-4',

    },

  ]

const data = { name: 'Hey Some Value', name2: 'Another value !', name3: 42 }
</script>

<template>
  <h2 class="text-color-[var(--p-primary-color)]">
    Grid in Data Edit
  </h2>
  <h4>12 Column Grid used</h4>
  <div class="w-1/3">
    <FormKitDataEdit :columns="2" :schema="schema" :data="data" :debug-schema="false" :debug-data="false" show-reset show-cancel show-dirty-badge @on-cancel="cancelHandler" />
  </div>
  <h2 class="text-color-[var(--p-primary-color)]">
    Grid in Data View
  </h2>
  <div class="w-1/3">
    <FormKitDataView :columns="2" :schema="outputSchema" :data="data" :debug-schema="false" :debug-data="false" />
  </div>
</template>

<style lang='scss'>

</style>
