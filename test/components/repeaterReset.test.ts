import { getNode, reset } from '@formkit/core'
import { defaultConfig, plugin } from '@formkit/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, reactive, ref } from 'vue'
import FormKitDataEdit from '../../src/components/FormKitDataEdit.vue'
import { formRepeaterDefinition } from '../../src/definitions/repeater'

const Button = defineComponent({
  props: ['label'],
  setup: (p, { attrs }) => () => h('button', attrs, p.label),
})
// a config of its own for every app: FormKit's plugin keeps state in the config it is given
function freshConfig() {
  return defaultConfig({
    inputs: { formRepeater: formRepeaterDefinition },
  })
}
function mountEdit(props: Record<string, unknown>) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const app = createApp({
    render: () => h(FormKitDataEdit, props),
  })
  app.use(plugin, freshConfig()).component('Button', Button)
  app.mount(el)
  return {
    el,
    unmount: () => {
      app.unmount()
      el.remove()
    },
  }
}
const schema = [
  { $formkit: 'text', name: 'title' },
  {
    $formkit: 'formRepeater',
    name: 'rows',
    children: [
      { $formkit: 'text', name: 'label' },
    ],
  },
]
function initial() {
  return {
    title: 'T',
    rows: [
      { label: 'first' },
      { label: 'second' },
    ],
  }
}
// FormKit mutates the objects it is given, so every use gets a fresh one
function edited() {
  return {
    title: 'changed',
    rows: [
      { label: 'edited' },
    ],
  }
}
async function settle() {
  await nextTick()
  await new Promise(resolve => setTimeout(resolve, 50))
  await nextTick()
}

let wrapper: ReturnType<typeof mountEdit> | undefined
afterEach(() => wrapper?.unmount())

describe('cancel button', () => {
  it('is hidden by default and emits onCancel when shown', async () => {
    const onCancel = vi.fn()
    wrapper = mountEdit({
      id: 'cancel-hidden',
      schema,
      data: initial(),
    })
    await settle()
    expect(wrapper.el.textContent).not.toContain('Cancel')
    wrapper.unmount()

    wrapper = mountEdit({
      id: 'cancel-shown',
      schema,
      data: initial(),
      showCancel: true,
      onOnCancel: onCancel,
    })
    await settle()
    const button = [
      ...wrapper.el.querySelectorAll('button'),
    ].find(b => b.textContent === 'Cancel')!
    button.click()
    expect(onCancel).toHaveBeenCalledOnce()
    expect(button.getAttribute('variant')).toBe('outlined')
    expect(getNode('cancel-shown')!.value).toMatchObject(initial())
  })
})

describe('dirty badge', () => {
  it('is hidden by default, shows for changed data and hides after reset or save', async () => {
    wrapper = mountEdit({
      id: 'dirty-off',
      schema,
      data: initial(),
    })
    await settle()
    getNode('dirty-off')!.input(edited(), false)
    await settle()
    expect(wrapper.el.querySelector('.formkit-dirty-badge')).toBeNull()
    wrapper.unmount()

    wrapper = mountEdit({
      id: 'dirty-on',
      schema,
      data: initial(),
      showDirtyBadge: true,
      showReset: true,
    })
    await settle()
    const badge = () => wrapper!.el.querySelector('.formkit-dirty-badge')
    expect(badge()).toBeNull()
    const form = getNode('dirty-on')!
    form.input(edited(), false)
    await settle()
    expect(badge()?.textContent).toBe('Unsaved changes')
    form.input(initial(), false)
    await settle()
    expect(badge()).toBeNull()
    form.input(edited(), false)
    await settle()
    wrapper.el.querySelector<HTMLButtonElement>('button[type="reset"]')!.click()
    await settle()
    expect(badge()).toBeNull()
    form.input({
      ...initial(),
      title: 'again',
    }, false)
    await settle()
    expect(badge()).not.toBeNull()
    wrapper.el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await settle()
    expect(badge()).toBeNull()
  })
})

describe('cancel and reset revert the form', () => {
  async function typeInto(el: HTMLElement, index: number, value: string) {
    const input = el.querySelectorAll('input')[index]!
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
  }
  const click = async (el: HTMLElement, label: string) => {
    [
      ...el.querySelectorAll('button'),
    ].find(b => b.textContent === label)!.click()
    await settle()
  }
  const flat = [
    { $formkit: 'text', name: 'title' },
    { $formkit: 'text', name: 'other' },
  ]
  const state = (el: HTMLElement) => ({
    inputs: [
      ...el.querySelectorAll('input'),
    ].map(i => i.value),
    badge: !!el.querySelector('.formkit-dirty-badge'),
  })

  it('cancel restores the initial values and hides the badge', async () => {
    const onCancel = vi.fn()
    wrapper = mountEdit({
      id: 'cancel-revert',
      schema: flat,
      data: { title: 'T', other: 'O' },
      showCancel: true,
      showDirtyBadge: true,
      onOnCancel: onCancel,
    })
    await settle()
    await typeInto(wrapper.el, 0, 'X')
    expect(state(wrapper.el)).toEqual({
      inputs: ['X', 'O'],
      badge: true,
    })
    await click(wrapper.el, 'Cancel')
    expect(state(wrapper.el)).toEqual({
      inputs: ['T', 'O'],
      badge: false,
    })
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('after a save cancel and reset go back to the saved values', async () => {
    wrapper = mountEdit({
      id: 'cancel-saved',
      schema: flat,
      data: { title: 'T', other: 'O' },
      showCancel: true,
      showReset: true,
      showDirtyBadge: true,
    })
    await settle()
    await typeInto(wrapper.el, 0, 'Y')
    wrapper.el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await settle()
    expect(state(wrapper.el).badge).toBe(false)
    await typeInto(wrapper.el, 1, 'Z')
    await click(wrapper.el, 'Cancel')
    expect(state(wrapper.el)).toEqual({
      inputs: ['Y', 'O'],
      badge: false,
    })
    await typeInto(wrapper.el, 0, 'W')
    await click(wrapper.el, 'Reset')
    expect(state(wrapper.el)).toEqual({
      inputs: ['Y', 'O'],
      badge: false,
    })
    await typeInto(wrapper.el, 0, 'V')
    expect(state(wrapper.el)).toEqual({
      inputs: ['V', 'O'],
      badge: true,
    })
  })
})

describe('fields with their own default value', () => {
  const withDefaults = [
    { $formkit: 'text', name: 'a', value: 'default A' },
    { $formkit: 'text', name: 'b' },
  ]

  it('are not dirty on load, and cancel and reset keep the defaults', async () => {
    wrapper = mountEdit({
      id: 'defaults',
      schema: withDefaults,
      data: {},
      showCancel: true,
      showReset: true,
      showDirtyBadge: true,
    })
    await settle()
    const el = wrapper.el
    expect(el.querySelector('.formkit-dirty-badge')).toBeNull()

    const input = el.querySelectorAll('input')[0]!
    input.value = 'changed'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
    expect(el.querySelector('.formkit-dirty-badge')).not.toBeNull()
    for (const label of ['Cancel', 'Reset']) {
      [
        ...el.querySelectorAll('button'),
      ].find(b => b.textContent === label)!.click()
      await settle()
      expect(el.querySelectorAll('input')[0]!.value).toBe('default A')
      expect(el.querySelector('.formkit-dirty-badge')).toBeNull()
      input.value = 'changed'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await settle()
    }
  })
})

describe('reactive data passed as the data prop', () => {
  it('shows the badge for the very first change and cancel reverts it', async () => {
    const schemaWithDefault = [
      { $formkit: 'text', name: 'a', value: 'default A' },
    ]
    const data = reactive({})
    wrapper = mountEdit({
      id: 'reactive-data',
      schema: schemaWithDefault,
      data,
      showCancel: true,
      showDirtyBadge: true,
    })
    await settle()
    const el = wrapper.el
    const input = el.querySelector('input')!
    const type = async (value: string) => {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await settle()
    }
    expect(el.querySelector('.formkit-dirty-badge')).toBeNull()
    await type('first change')
    expect(el.querySelector('.formkit-dirty-badge')).not.toBeNull()
    await type('second change')
    expect(el.querySelector('.formkit-dirty-badge')).not.toBeNull()
    ;[
      ...el.querySelectorAll('button'),
    ].find(b => b.textContent === 'Cancel')!.click()
    await settle()
    expect(input.value).toBe('default A')
    expect(el.querySelector('.formkit-dirty-badge')).toBeNull()
  })
})

describe('data replaced by the parent', () => {
  it('becomes the new baseline: no badge, and cancel reverts to it', async () => {
    const flat = [
      { $formkit: 'text', name: 'title' },
    ]
    const data = ref<Record<string, unknown>>({ title: 'one' })
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({
      render: () => h(FormKitDataEdit, {
        id: 'replaced-data',
        schema: flat,
        data: data.value,
        showCancel: true,
        showDirtyBadge: true,
      }),
    })
    app.use(plugin, freshConfig()).component('Button', Button)
    app.mount(el)
    await settle()
    data.value = { title: 'two' }
    await settle()
    const input = el.querySelector('input')!
    expect(input.value).toBe('two')
    expect(el.querySelector('.formkit-dirty-badge')).toBeNull()
    input.value = 'edited'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
    expect(el.querySelector('.formkit-dirty-badge')).not.toBeNull()
    ;[
      ...el.querySelectorAll('button'),
    ].find(b => b.textContent === 'Cancel')!.click()
    await settle()
    expect(input.value).toBe('two')
    expect(el.querySelector('.formkit-dirty-badge')).toBeNull()
    app.unmount()
    el.remove()
  })
})

describe('form ids and the data a form hands out', () => {
  const flat = [
    { $formkit: 'text', name: 'title' },
  ]
  const typeInto = async (el: HTMLElement, value: string) => {
    const input = el.querySelector('input')!
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
  }

  it('two forms without an id do not reset each other', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const props = (title: string) => ({
      schema: flat,
      data: { title },
      showCancel: true,
      showDirtyBadge: true,
    })
    const app = createApp({
      render: () => [
        h('div', { class: 'first' }, h(FormKitDataEdit, props('one'))),
        h('div', { class: 'second' }, h(FormKitDataEdit, props('two'))),
      ],
    })
    app.use(plugin, freshConfig()).component('Button', Button)
    app.mount(el)
    try {
      const first = el.querySelector<HTMLElement>('.first')!
      const second = el.querySelector<HTMLElement>('.second')!
      await settle()
      await typeInto(first, 'ONE-EDITED')
      expect(first.querySelector('.formkit-dirty-badge')).not.toBeNull()
      expect(second.querySelector('.formkit-dirty-badge')).toBeNull()
      ;[
        ...first.querySelectorAll('button'),
      ].find(b => b.textContent === 'Cancel')!.click()
      await settle()
      expect(first.querySelector('input')!.value).toBe('one')
      expect(second.querySelector('input')!.value).toBe('two')
    }
    finally {
      app.unmount()
      el.remove()
    }
  })

  it('does not change the data object until the parent takes the saved data', async () => {
    const data = reactive<Record<string, unknown>>({ title: 'T' })
    wrapper = mountEdit({
      id: 'one-way',
      schema: flat,
      data,
      showDirtyBadge: true,
    })
    await settle()
    await typeInto(wrapper.el, 'edited')
    expect(data.title).toBe('T')
    expect(wrapper.el.querySelector('.formkit-dirty-badge')).not.toBeNull()
    data.title = 'from parent'
    await settle()
    expect(wrapper.el.querySelector('input')!.value).toBe('from parent')
    expect(wrapper.el.querySelector('.formkit-dirty-badge')).toBeNull()
  })

  it('v-model stays a live two-way binding', async () => {
    const model = ref<Record<string, unknown>>({ title: 'T' })
    wrapper = mountEdit({
      'id': 'two-way',
      'schema': flat,
      'modelValue': model.value,
      'onUpdate:modelValue': (value: Record<string, unknown>) => {
        model.value = value
      },
    })
    await settle()
    await typeInto(wrapper.el, 'live')
    expect(model.value.title).toBe('live')
    expect(model.value).not.toHaveProperty('slots')
  })

  it('keeps the internal slots entry out of the saved data and the data object', async () => {
    const data = reactive<Record<string, unknown>>({ title: 'T' })
    const onDataSaved = vi.fn()
    wrapper = mountEdit({
      id: 'no-slots',
      schema: flat,
      data,
      onDataSaved,
    })
    await settle()
    await typeInto(wrapper.el, 'edited')
    expect(data).not.toHaveProperty('slots')
    wrapper.el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await settle()
    expect(onDataSaved).toHaveBeenCalledOnce()
    expect(onDataSaved.mock.calls[0]![0]).toEqual({ title: 'edited' })
  })
})

describe('a repeater takes values pushed into it', () => {
  const rowsSchema = [
    {
      $formkit: 'formRepeater',
      name: 'rows',
      children: [
        { $formkit: 'text', name: 'label' },
      ],
    },
  ]
  const labels = (el: HTMLElement) => [
    ...el.querySelectorAll('input'),
  ].map(input => input.value)

  it('shows the rows of data that the parent replaces, fewer or more', async () => {
    const data = ref<Record<string, unknown>>({
      rows: [
        { label: 'a' },
        { label: 'b' },
        { label: 'c' },
      ],
    })
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({
      render: () => h(FormKitDataEdit, { id: 'repeater-replaced', schema: rowsSchema, data: data.value }),
    })
    app.use(plugin, freshConfig()).component('Button', Button)
    app.mount(el)
    try {
      await settle()
      expect(labels(el)).toEqual(['a', 'b', 'c'])
      data.value = {
        rows: [
          { label: 'x' },
        ],
      }
      await settle()
      expect(labels(el)).toEqual(['x'])
      expect(getNode('repeater-replaced')!.value).toMatchObject({
        rows: [
          { label: 'x' },
        ],
      })
      data.value = {
        rows: [
          { label: 'p' },
          { label: 'q' },
          { label: 'r' },
          { label: 's' },
        ],
      }
      await settle()
      expect(labels(el)).toEqual(['p', 'q', 'r', 's'])
    }
    finally {
      app.unmount()
      el.remove()
    }
  })

  it('takes form.input() and still follows typing and v-model', async () => {
    const model = ref<Record<string, unknown>>({
      rows: [
        { label: 'a' },
        { label: 'b' },
      ],
    })
    wrapper = mountEdit({
      'id': 'repeater-pushed',
      'schema': rowsSchema,
      'modelValue': model.value,
      'onUpdate:modelValue': (value: Record<string, unknown>) => {
        model.value = value
      },
    })
    await settle()
    getNode('repeater-pushed')!.input({
      rows: [
        { label: 'only' },
      ],
    }, false)
    await settle()
    expect(labels(wrapper.el)).toEqual(['only'])
    const input = wrapper.el.querySelector('input')!
    input.value = 'typed'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
    expect(model.value).toMatchObject({
      rows: [
        { label: 'typed' },
      ],
    })
  })
})

describe('action buttons', () => {
  it('render cancel, reset, then the primary submit button last', async () => {
    wrapper = mountEdit({
      id: 'button-order',
      schema,
      data: initial(),
      showReset: true,
      showCancel: true,
    })
    await settle()
    const labels = () => [
      ...wrapper!.el.querySelectorAll<HTMLElement>('.formkit-actions button'),
    ].filter(b => b.style.display !== 'none').map(b => b.textContent)
    // Reset has nothing to revert while the form is clean
    expect(labels()).toEqual(['Cancel', 'Save'])
    getNode('button-order')!.input(edited(), false)
    await settle()
    expect(labels()).toEqual(['Cancel', 'Reset', 'Save'])
  })
})

describe('reset with a repeater', () => {
  it('formKitDataEdit Reset restores repeater row fields', async () => {
    wrapper = mountEdit({
      id: 'reset-repeater',
      schema,
      data: initial(),
      showReset: true,
    })
    await settle()
    const form = getNode('reset-repeater')!
    // edit the first row the way a user does: programmatic input does not reach a repeater, see below
    const rowInput = wrapper.el.querySelectorAll('input')[1]!
    rowInput.value = 'edited'
    rowInput.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
    expect((form.value as ReturnType<typeof initial>).rows[0]!.label).toBe('edited')
    wrapper.el.querySelector<HTMLButtonElement>('button[type="reset"]')!.click()
    await settle()
    expect(form.value).toEqual(initial())
  })

  it('plain reset() restores the rows too, now that a repeater takes pushed values', async () => {
    wrapper = mountEdit({
      id: 'reset-repeater-plain',
      schema,
      data: initial(),
    })
    await settle()
    const form = getNode('reset-repeater-plain')!
    form.input(edited(), false)
    await settle()
    reset('reset-repeater-plain')
    await settle()
    expect(form.value).toEqual(initial())
  })
})
