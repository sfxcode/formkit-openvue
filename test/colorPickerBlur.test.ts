import { describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import FormColorPicker from '../src/components/FormColorPicker.vue'

describe('formColorPicker blur', () => {
  it('blurs the node on focusout leaving the picker', () => {
    const blur = vi.fn()
    const context: any = {
      attrs: {},
      handlers: { blur },
      node: {
        input: vi.fn(),
      },
      _value: '',
      state: {},
    }
    const el = document.createElement('div')
    const app = createApp({
      render: () => h(FormColorPicker, { context }),
    })
    app.component('ColorPicker', defineComponent({
      render: () => h('input'),
    }))
    app.mount(el)
    el.querySelector('.p-formkit')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    expect(blur).toHaveBeenCalledTimes(1)
    app.unmount()
  })
})
