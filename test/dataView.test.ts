import { defaultConfig, plugin } from '@formkit/vue'
import { describe, expect, it } from 'vitest'
import { createApp, h, nextTick, reactive } from 'vue'
import FormKitDataView from '../src/components/FormKitDataView.vue'

describe('formKitDataView', () => {
  it('does not mutate the caller data and follows in-place changes', async () => {
    const data = reactive<Record<string, any>>({ name: 'a' })
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({
      render: () => h(FormKitDataView, {
        data,
        schema: [
          {
            $el: 'span',
            attrs: { class: 'n' },
            children: '$name',
          },
        ],
      }),
    })
    app.use(plugin, defaultConfig())
    app.mount(el)
    await nextTick()
    await new Promise(r => setTimeout(r, 20))
    expect(el.querySelector('.n')?.textContent).toBe('a')
    expect('slots' in data).toBe(false)
    data.name = 'b'
    await new Promise(r => setTimeout(r, 20))
    expect(el.querySelector('.n')?.textContent).toBe('b')
    expect('slots' in data).toBe(false)
    app.unmount()
  })
})
