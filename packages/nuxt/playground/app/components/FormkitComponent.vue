<script setup lang="ts">
import { useI18n } from 'vue-i18n'

// Port of the playground page of formkit-primevue-nuxt (useFormKitSchema is auto-imported)
const { addElement } = useFormKitSchema()
const { t } = useI18n()

const options = computed(() => [
  {
    label: t('app.sample.refresh'),
    value: 'refresh',
  },
  {
    label: t('app.sample.hourly'),
    value: 'hourly',
  },
  {
    label: t('app.sample.daily'),
    value: 'daily',
  },
])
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

const schema = computed(() => [
  addElement('h3', [
    t('app.sample.heading'),
  ]),
  {
    $formkit: 'formOutputDate',
    name: 'date',
    label: t('app.sample.formattedDate'),
  },
  {
    $formkit: 'formInputText',
    name: 'email',
    label: t('app.sample.email'),
    help: t('app.sample.emailHelp'),
    validation: 'required|email',
  },
  {
    $formkit: 'formListbox',
    name: 'selectedCities',
    label: t('app.sample.cities'),
    help: t('app.sample.citiesHelp'),
    displayMode: 'transfer',
    transferLeftHeaderText: t('app.sample.available'),
    transferRightHeaderText: t('app.sample.selected'),
    transferHeaderClass: 'text-base font-semibold',
    transferAll: true,
    transferDragDrop: true,
    transferButtonSeverity: 'secondary',
    optionLabel: 'name',
    optionValue: 'code',
    options: cityOptions,
    filter: true,
    filterPlaceholder: t('app.sample.search'),
    validation: 'required|min:1',
    outerClass: 'span-all',
  },
  {
    $formkit: 'formRepeater',
    name: 'additionalMails',
    label: t('app.sample.mails'),
    newItem: createDefaultValue(),
    displayCloneButton: true,
    displayAddButton: true,
    displayDeleteButton: true,
    insertButtonLabel: t('app.sample.addMail'),
    outerClass: 'span-all',
    alwaysDisplayInsertButton: true,
    draggable: true,
    displayDragHandle: true,
    children: [
      {
        $formkit: 'formInputText',
        label: t('app.sample.mail'),
        name: 'email',
        validation: 'required|email',
      },
    ],
  },
  {
    $formkit: 'formTextarea',
    name: 'myText',
    label: t('app.sample.text'),
    rows: '5',
  },
  {
    $formkit: 'formDatePicker',
    name: 'myCalendar',
    label: t('app.sample.datePicker'),
    validation: '',
    showIcon: true,
  },
  {
    $formkit: 'formPassword',
    name: 'password',
    label: t('app.sample.password'),
    help: t('app.sample.passwordHelp'),
    validation: 'required|length:5,16',
  },
  {
    $formkit: 'formPassword',
    name: 'password_confirm',
    label: t('app.sample.confirm'),
    toggleMask: true,
    feedback: false,
    help: t('app.sample.confirmHelp'),
    validation: 'required|confirm',
    validationLabel: t('app.sample.confirmLabel'),
  },
  {
    $formkit: 'formCheckbox',
    name: 'eu_citizen',
    id: 'eu',
    suffix: t('app.sample.eu'),
  },
  {
    $formkit: 'formSelect',
    if: '$eu_citizen', // conditionals
    name: 'cookie_notice',
    label: t('app.sample.cookie'),
    value: 'hourly',
    showClear: false,
    filter: false,
    optionLabel: 'label',
    optionValue: 'value',
    options: options.value,
    help: t('app.sample.cookieHelp'),
  },
  {
    $formkit: 'formSlider',
    name: 'slider',
    label: t('app.sample.maxMessages'),
    style: 'width: 200px;margin-top: 6px;margin-bottom: 4px',
    min: 5,
    step: 5,
    value: 10,
  },
  {
    $formkit: 'formKnob',
    name: 'knob',
    label: t('app.sample.knob'),
    value: 50,
  },
])

async function submitHandler() {
  // Lets pretend this is an ajax request:
  await new Promise(resolve => setTimeout(resolve, 1000))
}
</script>

<template>
  <Card>
    <template #title>
      {{ t('app.title') }}
    </template>
    <template #content>
      <FormKitDataEdit
        v-if="data"
        v-model="data"
        :schema="schema"
        :columns="2"
        :show-reset="true"
        :debug-schema="false"
        :debug-data="true"
        :submit-label="t('app.save')"
        :reset-label="t('app.reset')"
        :dirty-label="t('app.dirty')"
        @data-saved="submitHandler"
      />
    </template>
  </Card>
</template>
