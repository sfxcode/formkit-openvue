# Form Components

For the simple usage with schema and data values FormKitDataEdit and FormKitDataView components are available.

<DisplayFormComponents />

## Usage

To use the components there must be an import or global registration.

```vue
    <FormKitDataEdit v-model="formData" :schema="formSchema"
                     @data-saved="submitHandler"
/>
```

### Debug

Use properties **:debug-schema="true"** and / or **:debug-data="true"** for debugging of schema / data.

## FormKitDataEdit

### Main Properties

| Property      | Type      | Description
|:--------------| :-------- |:--------------------------------------------------------|
| v-model       | Object    | The data object to be edited with 2-Way-Binding         |
| data          | Object    | The data to be edited. One-way: the form edits a copy, your object is not changed |
| :schema       | Object    | The schema object to be used                            |
| id            | String    | The FormKit id of the form, Default: unique per instance |
| :debug-schema | Boolean   | Display the schema                                      |
| :debug-data   | Boolean   | Display the data                                        |
| :show-reset   | Boolean   | Display a Button for resetting data to the last saved (or initial) state, only while the form has changes |
| :show-dirty-badge | Boolean | Display a badge while the form differs from its initial value (or its last save) |
| :show-cancel  | Boolean   | Display a Cancel button: reverts the form to its last saved (or initial) value and emits `onCancel` |
### Style Properties

| Property       | Type    | Description
|:---------------|:--------|:--------------------------------------------|
| formClass      | String  | Add additional classes to the form          |
| columns        | 1 \| 2 \| 3 \| 4 | Responsive grid (also on FormKitDataView). Uses container queries: the count follows the component's own width. 2 columns from 36rem, 3 and 4 columns step up from 2 at 36rem and reach full count at 56rem. Actions and messages span the full row. Default: unset (no grid, layout unchanged). Needs `dist/style.css` or `dist/sass/formkit-openvue.scss`. |
| actionsClass   | String  | Add additional classes to the action div    |
| submitClass    | String  | Add additional classes to the submit button |
| submitSeverity | String  | OpenVue Button severity                    |
| submitLabel    | String  | Default: Save                               |
| submitIcon     | String  | OpenVue Button icon                        |
| resetClass     | String  | Add additional classes to the reset button  |
| resetSeverity  | String  | OpenVue Button severity                    |
| resetLabel    | String  | Default: Reset                              |
| resetIcon     | String  | OpenVue Button icon                        |
| dirtyLabel     | String  | Text of the dirty badge, Default: Unsaved changes |
| dirtyBadgeClass | String | Add additional classes to the dirty badge   |
| cancelClass    | String  | Add additional classes to the cancel button |
| cancelSeverity | String  | OpenVue Button severity, Default: secondary |
| cancelVariant  | String  | OpenVue Button variant, Default: outlined   |
| cancelLabel    | String  | Default: Cancel                             |
| cancelIcon     | String  | OpenVue Button icon                        |

### Example

```vue
<script setup lang='ts'>
import { FormKitDataEdit } from '@sfxcode/formkit-openvue/components'

const formSchema = ref({}) // some schema should be provided
const formData = ref({}) // some data

async function submitHandler(data: any) {
  // some action on form submit
}
</script>

<template>
  <div>
    <FormKitDataEdit
      v-model="formData" :schema="formSchema"
      :debug-schema="false" :debug-data="true"
      @data-saved="submitHandler"
    />
  </div>
</template>
```

## FormKitDataView

Same as FormKitDataEdit but without Action Buttons.
