import { getNode } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import { createOpenVueFormKitConfig } from '../src'
import { fileRules } from '../src/utils'

// Mimics openvue's advanced FileUpload: it keeps appending picks to its own `files`.
const widget = vi.hoisted(() => ({ current: null as any }))
vi.mock('openvue/fileupload', async () => {
  const { defineComponent, h } = await import('vue')
  return {
    default: defineComponent({
      emits: ['select', 'clear', 'remove'],
      data: () => ({ files: [] as File[] }),
      created() {
        widget.current = this
      },
      methods: {
        pick(file: File) {
          this.files.push(file)
          this.$emit('select', { files: this.files })
        },
        clear() {
          this.files = []
          this.$emit('clear')
        },
      },
      render: () => h('div'),
    }),
  }
})
vi.mock('openvue/progressbar', () => ({
  default: defineComponent({
    setup: () => () => h('div'),
  }),
}))

const wait = (ms = 30) => new Promise(r => setTimeout(r, ms))
const mounted: Array<() => void> = []
afterEach(() => mounted.splice(0).forEach(u => u()))

function setup(upload: () => Promise<unknown>, multiple = true) {
  const submitted: unknown[] = []
  const config = createOpenVueFormKitConfig({
    rules: fileRules,
  })
  const el = document.createElement('div')
  document.body.appendChild(el)
  const Comp = defineComponent({
    setup: () => () => h(FormKit as any, {
      type: 'form',
      actions: false,
      onSubmit: (v: unknown) => submitted.push(v),
    }, () => h(FormKit as any, {
      type: 'formFileUpload',
      id: 'doc',
      name: 'doc',
      multiple,
      upload,
      validation: 'maxFileSize:1kb',
    })),
  })
  const app = createApp(Comp)
  app.use(plugin, defaultConfig(config))
  app.mount(el)
  mounted.push(() => app.unmount())
  return { el, submitted }
}

describe('formFileUpload', () => {
  it('registers the input type', () => {
    expect(createOpenVueFormKitConfig().inputs).toHaveProperty('formFileUpload')
  })

  it('waits for running uploads before submit', async () => {
    let finish!: () => void
    const { el, submitted } = setup(() => new Promise<void>((resolve) => {
      finish = resolve
    }))
    await wait()
    getNode('doc')!.input([
      new File(['x'], 'a.txt'),
    ])
    await wait()
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await wait()
    expect(submitted).toHaveLength(0)
    finish()
    await wait(60)
    expect(submitted).toHaveLength(1)
  })

  it('blocks submit when an upload fails', async () => {
    const { el, submitted } = setup(() => Promise.reject(new Error('boom')))
    await wait()
    getNode('doc')!.input([
      new File(['x'], 'a.txt'),
    ])
    await wait()
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await wait(60)
    expect(submitted).toHaveLength(0)
  })

  it('keeps only the newest file in single mode', async () => {
    const { submitted } = setup(() => Promise.resolve(), false)
    await wait()
    const a = new File(['a'], 'a.pdf')
    const b = new File(['b'], 'b.pdf')
    widget.current.pick(a)
    await wait()
    expect((getNode('doc')!.value as File).name).toBe('a.pdf')
    widget.current.pick(b)
    await wait()
    expect((getNode('doc')!.value as File).name).toBe('b.pdf')
    expect(widget.current.files).toEqual([b])
    expect(submitted).toHaveLength(0)
  })

  it('clears the widget file list when the form value is reset', async () => {
    setup(() => Promise.resolve(), false)
    await wait()
    widget.current.pick(new File(['a'], 'a.pdf'))
    await wait()
    expect(widget.current.files).toHaveLength(1)
    getNode('doc')!.input(undefined)
    await wait()
    expect(widget.current.files).toHaveLength(0)
  })
})
