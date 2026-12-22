import { describe, expect, it } from 'vitest'
import { createApp, defineComponent } from 'vue'
import { useFormInputs } from '../src/composables/useFormInputs'

describe('useFormInputs', () => {
  it('registers the inputs', () => {
    const app = createApp({})
    useFormInputs().registerInputs(app)
    expect(app.component('InputText')).toBeDefined()
    expect(app.component('Button')).toBeDefined()
  })

  it('keeps components that are already registered', () => {
    const own = defineComponent({
      name: 'Own',
      render: () => null,
    })
    const app = createApp({})
    app.component('InputText', own)
    useFormInputs().registerInputs(app)
    expect(app.component('InputText')).toBe(own)
    expect(app.component('Select')).toBeDefined()
  })
})
