// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { underlineToHtml } from '../src/utils/markdownUnderline'
import { sanitizeHtml } from '../src/utils/sanitizeHtml'

async function md(text: string) {
  const { marked } = await import('marked')
  return sanitizeHtml(await marked.parse(underlineToHtml(text), { async: true, gfm: true }))
}

describe('sanitizeHtml', () => {
  it('keeps prose markup', () => {
    expect(sanitizeHtml('<p>Hi <strong>you</strong> <a href="https://a.b">l</a></p>')).toBe('<p>Hi <strong>you</strong> <a href="https://a.b">l</a></p>')
  })

  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<p onclick="alert(1)">x</p>',
    '<a href="javascript:alert(1)">x</a>',
    '<a href="JaVaScRiPt:alert(1)">x</a>',
    '<iframe src="https://evil"></iframe>',
    '<form action="https://evil"><button>x</button></form>',
    '<svg onload=alert(1)></svg>',
    '<style>body{display:none}</style>',
    '<base href="https://evil/">',
    '<div style="position:fixed;inset:0" class="fixed">x</div>',
    '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
    '<input type="text" value="x">',
  ])('neutralizes %s', (payload) => {
    const out = sanitizeHtml(payload).toLowerCase()
    for (const bad of [
      '<script',
      'onerror',
      'onclick',
      'onload',
      'javascript:',
      '<iframe',
      '<form',
      '<svg',
      '<style',
      '<base',
      'style=',
      'class=',
      '<math',
      'type="text"',
    ])
      expect(out).not.toContain(bad)
  })

  it('keeps task list checkboxes disabled', () => {
    expect(sanitizeHtml('<input type="checkbox" checked>')).toContain('disabled')
  })

  it('returns empty for empty input', () => {
    expect(sanitizeHtml('')).toBe('')
  })
})

describe('markdown output', () => {
  it('renders markdown and underline', async () => {
    const out = await md('# T\n\n**b** ++u++')
    expect(out).toContain('<h1')
    expect(out).toContain('<strong>b</strong>')
    expect(out).toContain('<u>u</u>')
  })

  it('does not treat C++ as underline', () => {
    expect(underlineToHtml('C++11 vs C++14')).toBe('C++11 vs C++14')
    expect(underlineToHtml('`++x++`')).toBe('`++x++`')
  })

  it('strips raw html attacks in markdown', async () => {
    const out = await md('[x](javascript:alert(1))\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<iframe src="x"></iframe>')
    expect(out).not.toMatch(/javascript:|<script|onerror|<iframe/i)
  })
})

async function mountEditor(context: Record<string, unknown>) {
  const { createApp, reactive, nextTick } = await import('vue')
  const { default: FormOutputEditor } = await import('../src/components/FormOutputEditor.vue')
  const ctx = reactive(context)
  const el = document.createElement('div')
  const app = createApp(FormOutputEditor, { context: ctx })
  app.mount(el)
  return {
    ctx,
    el,
    app,
    nextTick,
    content: () => el.querySelector('.p-output-editor-content')!.innerHTML,
  }
}
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms))

describe('formOutputEditor component', () => {
  afterEach(() => {
    vi.doUnmock('marked')
    vi.doUnmock('../src/utils/sanitizeHtml')
    vi.resetModules()
  })

  it('stays empty when the value is cleared during an in-flight render', async () => {
    vi.resetModules()
    let release!: (html: string) => void
    vi.doMock('marked', () => ({
      marked: {
        parse: () => new Promise<string>((r) => { release = r }),
      },
    }))
    const { ctx, content, app } = await mountEditor({ contentType: 'markdown', _value: '# old' })
    await tick()
    expect(release).toBeTypeOf('function')
    ctx._value = ''
    await tick()
    release('<p>old</p>')
    await tick()
    expect(content()).toBe('')
    app.unmount()
  })

  it('fails closed when a dynamic import fails', async () => {
    vi.resetModules()
    vi.doMock('../src/utils/sanitizeHtml', () => {
      throw new Error('chunk failed')
    })
    const rejections: unknown[] = []
    const onRejection = (e: unknown) => rejections.push(e)
    process.on('unhandledRejection', onRejection)
    const { content, app } = await mountEditor({ contentType: 'html', _value: '<p>hi</p>' })
    await tick(50)
    process.off('unhandledRejection', onRejection)
    expect(content()).toBe('')
    expect(rejections).toHaveLength(0)
    app.unmount()
  })
})
