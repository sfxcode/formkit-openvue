import { defaultConfig, plugin } from '@formkit/vue'
import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import FormKitDataEdit from '../../src/components/FormKitDataEdit.vue'
import FormKitDataView from '../../src/components/FormKitDataView.vue'
import { columnsFormClass, isValidColumns } from '../../src/utils/columnsClass'

const Button = defineComponent({
  props: ['label'],
  setup: (p, { attrs }) => () => h('button', attrs, p.label),
})

function mount(comp: any, props: Record<string, unknown>) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const app = createApp({
    render: () => h(comp, props),
  })
  app.use(plugin, defaultConfig()).component('Button', Button)
  app.mount(el)
  return {
    el,
    unmount: () => {
      app.unmount()
      el.remove()
    },
  }
}

describe('columns', () => {
  it('builds classes and validates', () => {
    expect(columnsFormClass(undefined)).toBe('')
    expect(columnsFormClass(3)).toBe('p-formkit-columns p-formkit-columns-3')
    expect(isValidColumns(5)).toBe(false)
    expect(isValidColumns(undefined)).toBe(true)
  })

  for (const [name, comp, base] of [
    ['DataEdit', FormKitDataEdit, 'p-formkit-data-edit'],
    ['DataView', FormKitDataView, 'p-formkit-data-view'],
  ] as const) {
    it(`${name} renders the grid classes in a container when columns is set`, () => {
      const { el, unmount } = mount(comp, { columns: 2, formClass: 'mine' })
      const form = el.querySelector('form')!
      expect(form.classList.contains('p-formkit-columns')).toBe(true)
      expect(form.classList.contains('p-formkit-columns-2')).toBe(true)
      expect(form.classList.contains(base)).toBe(true)
      expect(form.classList.contains('mine')).toBe(true)
      expect(form.parentElement!.classList.contains('p-formkit-columns-container')).toBe(true)
      unmount()
    })

    it(`${name} is unchanged without columns`, () => {
      const { el, unmount } = mount(comp, { formClass: 'mine' })
      const form = el.querySelector('form')!
      expect(form.className).not.toContain('p-formkit-columns')
      expect(form.parentElement!.classList.contains('p-formkit-columns-container')).toBe(false)
      expect(form.classList.contains('mine')).toBe(true)
      unmount()
    })
  }
})
