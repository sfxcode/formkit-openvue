<script setup lang="ts">
// the public composables (useFormKitSchema, useFormInputs, ...) are auto-imported
const data = ref({
  name: '  Ada  ', // the trim plugin cleans it
  email: '',
  newsletter: true,
  role: 'dev',
  skills: [
    { skill: 'Vue' },
  ],
  clicks: 0,
})

const schema = [
  {
    $formkit: 'formInputText',
    name: 'name',
    label: 'Name',
    validation: 'required',
  },
  {
    $formkit: 'formInputText',
    name: 'email',
    label: 'Email',
    validation: 'required|email',
  },
  { $formkit: 'formCheckbox', name: 'newsletter', label: 'Newsletter' },
  {
    $formkit: 'formSelect',
    name: 'role',
    label: 'Role',
    options: ['dev', 'ops'],
  },
  { $formkit: 'counter', name: 'clicks', label: 'Clicks' },
  {
    $formkit: 'formRepeater',
    name: 'skills',
    label: 'Skills',
    newItem: { skill: '' },
    children: [
      { $formkit: 'formInputText', name: 'skill', label: 'Skill' },
    ],
  },
]
</script>

<template>
  <main>
    <h1>formkit-openvue-nuxt</h1>
    <FormKit v-model="data" type="form">
      <FormKitSchema :schema="schema" :data="data" />
    </FormKit>
    <FormKit type="formOutputText" label="Name (output)" :value="data.name" />
    <FormKit type="formOutputNumber" label="Price (output)" format="currency" :value="1234.5" />
    <FormKitDataEdit :data="data" :schema="schema" :columns="2" />
  </main>
</template>
