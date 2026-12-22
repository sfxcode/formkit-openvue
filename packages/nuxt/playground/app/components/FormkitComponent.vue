<script setup lang="ts">
import { useI18n } from 'vue-i18n'

// Port of the playground page of formkit-primevue-nuxt (useFormKitSchema is auto-imported)
const { addElement } = useFormKitSchema()
const { t } = useI18n()

const options = [
  { label: 'Every page load', value: 'refresh' },
  { label: 'Every hour', value: 'hourly' },
  { label: 'Every day', value: 'daily' },
]
const cityOptions = [
  { name: 'New York', code: 'NY' },
  { name: 'Rome', code: 'RM' },
  { name: 'London', code: 'LDN' },
  { name: 'Istanbul', code: 'IST' },
  { name: 'Paris', code: 'PRS' },
  { name: 'Berlin', code: 'BER' },
  { name: 'Tokyo', code: 'TKY' },
  { name: 'Madrid', code: 'MAD' },
]

function createDefaultValue(): object {
  return { email: 'name@mydomain.com' }
}

// a fixed date: `new Date()` differs between the server render and the browser (hydration)
const today = new Date('2026-01-15T10:00:00.000Z')

const data = ref({
  email: 'tom@mydomain.com',
  additionalMails: [
    { email: 'peter@mydomain.com' },
    { email: 'paul@mydomain.com' },
  ],
  myCalendar: today,
  date: today,
})

const schema = reactive([
  addElement('h3', ['Validation with FormKit - Inputs from OpenVue']),
  {
    $formkit: 'formOutputDate',
    name: 'date',
    label: 'Formatted Date',
  },
  {
    $formkit: 'formInputText',
    name: 'email',
    label: 'Email',
    help: 'This will be used for your account.',
    validation: 'required|email',
  },
  {
    $formkit: 'formListbox',
    name: 'selectedCities',
    label: 'Transfer Mode - Select Your Cities',
    help: 'Move cities between lists using buttons or drag and drop.',
    displayMode: 'transfer',
    transferLeftHeaderText: 'Available Cities',
    transferRightHeaderText: 'Selected Cities',
    transferHeaderClass: 'text-base font-semibold',
    transferAll: true,
    transferDragDrop: true,
    transferButtonSeverity: 'secondary',
    optionLabel: 'name',
    optionValue: 'code',
    options: cityOptions,
    filter: true,
    filterPlaceholder: 'Search cities...',
    validation: 'required|min:1',
    outerClass: 'span-all',
  },
  {
    $formkit: 'formRepeater',
    name: 'additionalMails',
    label: 'Additional Mails',
    newItem: createDefaultValue(),
    displayCloneButton: true,
    displayAddButton: true,
    displayDeleteButton: true,
    insertButtonLabel: 'Add Mail',
    outerClass: 'span-all',
    alwaysDisplayInsertButton: true,
    draggable: true,
    displayDragHandle: true,
    children: [
      {
        $formkit: 'formInputText',
        label: 'Additional Mail',
        name: 'email',
        validation: 'required|email',
      },
    ],
  },
  {
    $formkit: 'formTextarea',
    name: 'myText',
    label: 'Text',
    rows: '5',
  },
  {
    $formkit: 'formDatePicker',
    name: 'myCalendar',
    label: 'Date Picker',
    validation: '',
    showIcon: true,
  },
  {
    $formkit: 'formPassword',
    name: 'password',
    label: 'Password',
    help: 'Enter your new password.',
    validation: 'required|length:5,16',
  },
  {
    $formkit: 'formPassword',
    name: 'password_confirm',
    label: 'Confirm password',
    toggleMask: true,
    feedback: false,
    help: 'Enter your new password again to confirm it.',
    validation: 'required|confirm',
    validationLabel: 'password confirmation',
  },
  {
    $formkit: 'formCheckbox',
    name: 'eu_citizen',
    id: 'eu',
    suffix: 'Are you a european citizen?',
  },
  {
    $formkit: 'formSelect',
    if: '$eu_citizen', // conditionals
    name: 'cookie_notice',
    label: 'Cookie notice frequency',
    value: 'hourly',
    showClear: false,
    filter: false,
    optionLabel: 'label',
    optionValue: 'value',
    options,
    help: 'How often should we display a cookie notice?',
  },
  {
    $formkit: 'formSlider',
    name: 'slider',
    label: 'Max messages',
    style: 'width: 200px;margin-top: 6px;margin-bottom: 4px',
    min: 5,
    step: 5,
    value: 10,
  },
  {
    $formkit: 'formKnob',
    name: 'knob',
    label: 'Use Knob',
    value: 50,
  },
])

async function submitHandler() {
  // Lets pretend this is an ajax request:
  await new Promise(resolve => setTimeout(resolve, 1000))
}
</script>

<template>
  <div>
    <h2>{{ t('app.title') }}</h2>
    <div v-if="data">
      <FormKitDataEdit
        id="FormKitDataEdit1"
        v-model="data"
        :schema="schema"
        :columns="2"
        :show-reset="true"
        :debug-schema="false"
        :debug-data="true"
        :submit-label="t('app.save')"
        @data-saved="submitHandler"
        @on-reset="() => { console.log('reset triggered') }"
      />
    </div>
  </div>
</template>

<style>
/* `columns` lays the inputs out in a grid; wide inputs and headings take the whole row */
.p-formkit-columns > .span-all,
.p-formkit-columns > h3 {
  grid-column: 1 / -1;
}
</style>
