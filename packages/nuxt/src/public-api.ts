// What the module auto-imports into a consumer's app: only the library's public composables.
export const publicComposables = [
  'useFormInputs',
  'useFormKitRepeater',
  'useFormKitSchema',
  'useInputEditor',
  'useInputEditorSchema',
] as const

// Components registered globally. `FormKit` and `FormKitSchema` come from `@formkit/vue`, the data components
// from `@sfxcode/formkit-openvue`.
export const formKitComponents = [
  'FormKit',
  'FormKitSchema',
  'FormKitMessages',
  'FormKitSummary',
] as const
export const libraryComponents = ['FormKitDataEdit', 'FormKitDataView'] as const
