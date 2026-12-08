import type { Component } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import FormInputNumber from '../src/components/FormInputNumber.vue'
import FormSlider from '../src/components/FormSlider.vue'

type Emit = (event: string, ...args: any[]) => void

// Mounts a wrapper with a stubbed OpenVue component and returns the stub's emit function.
function mountWrapper(wrapper: Component, stubName: string, context: Record<string, any>) {
  let emit: Emit = () => {}
  const stub = defineComponent({
    name: stubName,
    inheritAttrs: false,
    props: {
      modelValue: { type: null, default: undefined },
    },
    emits: [
      'input',
      'change',
      'blur',
      'update:modelValue',
    ],
    setup(_, ctx) {
      emit = ctx.emit as Emit
      return () => h('div', { class: 'stub' })
    },
  })

  const el = document.createElement('div')
  const app = createApp({
    render: () => h(wrapper, { context }),
  })
  app.component(stubName, stub)
  app.mount(el)
  return {
    emit: (...args: Parameters<Emit>) => emit(...args),
    unmount: () => app.unmount(),
  }
}

function createContext(overrides: Record<string, any> = {}) {
  return {
    id: 'test',
    _value: undefined,
    attrs: {},
    state: { validationVisible: false, valid: true },
    handlers: {
      blur: vi.fn(),
    },
    node: {
      input: vi.fn(),
      value: undefined,
    },
    ...overrides,
  }
}

describe('formInputNumber', () => {
  let unmount: () => void
  afterEach(() => unmount?.())

  function setup() {
    const context = createContext()
    const mounted = mountWrapper(FormInputNumber, 'InputNumber', context)
    unmount = mounted.unmount
    return { context, emit: mounted.emit }
  }

  it('forwards numeric values to the node', () => {
    const { context, emit } = setup()
    emit('input', { value: 42 })
    expect(context.node.input).toHaveBeenCalledWith(42)
  })

  it('forwards null when the field is cleared', () => {
    const { context, emit } = setup()
    emit('input', { value: null })
    expect(context.node.input).toHaveBeenCalledWith(null)
  })

  // OpenVue >= 1.1.1 emits exact decimal strings beyond Number.MAX_SAFE_INTEGER
  it('forwards large values emitted as exact decimal strings', () => {
    const { context, emit } = setup()
    const big = '9007199254740993'
    emit('input', { value: big })
    expect(context.node.input).toHaveBeenCalledWith(big)
  })

  it('ignores unsupported value types', () => {
    const { context, emit } = setup()
    emit('input', { value: undefined })
    emit('input', {
      value: { nested: true },
    })
    expect(context.node.input).not.toHaveBeenCalled()
  })
})

describe('formSlider', () => {
  let unmount: () => void
  afterEach(() => unmount?.())

  it('forwards the slider value to the node and blur handler', () => {
    const context = createContext()
    const mounted = mountWrapper(FormSlider, 'Slider', context)
    unmount = mounted.unmount
    mounted.emit('change', 30)
    expect(context.node.input).toHaveBeenCalledWith(30)
    expect(context.handlers.blur).toHaveBeenCalled()
  })

  it('forwards range values', () => {
    const context = createContext()
    const mounted = mountWrapper(FormSlider, 'Slider', context)
    unmount = mounted.unmount
    mounted.emit('change', [10, 60])
    expect(context.node.input).toHaveBeenCalledWith([10, 60])
  })
})
