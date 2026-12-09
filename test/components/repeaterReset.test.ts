import { getNode, reset } from '@formkit/core'
import { defaultConfig, plugin } from '@formkit/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import FormKitDataEdit from '../../src/components/FormKitDataEdit.vue'
import { formRepeaterDefinition } from '../../src/definitions/repeater'

const Button = defineComponent({
  props: ['label'],
  setup: (p, { attrs }) => () => h('button', attrs, p.label),
})
const config = defaultConfig({
  inputs: { formRepeater: formRepeaterDefinition },
})
function mountEdit(props: Record<string, unknown>) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const app = createApp({
    render: () => h(FormKitDataEdit, props),
  })
  app.use(plugin, config).component('Button', Button)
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
const edited = {
  title: 'changed',
  rows: [
    { label: 'edited' },
  ],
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
    getNode('dirty-off')!.input(edited, false)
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
    form.input(edited, false)
    await settle()
    expect(badge()?.textContent).toBe('Unsaved changes')
    form.input(initial(), false)
    await settle()
    expect(badge()).toBeNull()
    form.input(edited, false)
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
    const labels = [
      ...wrapper.el.querySelectorAll('.formkit-actions button'),
    ].map(b => b.textContent)
    expect(labels).toEqual(['Cancel', 'Reset', 'Save'])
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
    form.input(edited, false)
    await settle()
    expect(form.value).toEqual(edited)
    wrapper.el.querySelector<HTMLButtonElement>('button[type="reset"]')!.click()
    await settle()
    expect(form.value).toEqual(initial())
  })

  it('plain reset() still loses row fields (why resetForm exists)', async () => {
    wrapper = mountEdit({
      id: 'reset-repeater-plain',
      schema,
      data: initial(),
    })
    await settle()
    const form = getNode('reset-repeater-plain')!
    form.input(edited, false)
    await settle()
    reset('reset-repeater-plain')
    await settle()
    expect((form.value as typeof edited).rows[0]?.label).toBeUndefined()
  })
})
