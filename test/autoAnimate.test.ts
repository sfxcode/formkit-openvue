// @vitest-environment jsdom
import { createNode } from '@formkit/core'
import { describe, expect, it, vi } from 'vitest'
import { createAutoAnimatePlugin } from '../src/plugins/autoAnimate'

const animate = vi.hoisted(() => vi.fn())
vi.mock('@formkit/auto-animate', () => ({ default: animate }))

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

async function makeNode(id: string, plugin: ReturnType<typeof createAutoAnimatePlugin>) {
  const node = createNode({
    type: 'input',
    plugins: [plugin],
    props: {
      id,
      type: 'text',
      definition: {
        type: 'input',
        schema: () => ({
          if: '$slots.outer',
          then: '$slots.outer',
          else: {
            $el: 'div',
            meta: { section: 'outer' },
          },
        }),
      },
    },
  })
  await wait(5)
  return node
}

function render(id: string, schema: unknown) {
  const attr = ((schema as any).else.attrs as Record<string, string>)['data-auto-animate']
  const el = document.createElement('div')
  el.id = id
  el.setAttribute('data-auto-animate', attr)
  document.body.appendChild(el)
  return el
}

describe('autoAnimate plugin', () => {
  it('keeps the configured options after the first node of a type is destroyed', async () => {
    const options = { duration: 777 }
    const plugin = createAutoAnimatePlugin(options, {
      text: ['outer'],
    })

    const a = await makeNode('a', plugin)
    // FormKit memoizes the compiled schema of a type, so later nodes reuse A's key.
    const memoized = (a.props.definition as any).schema({})
    a.destroy()

    const b = await makeNode('b', plugin)
    const elB = render('b', memoized)
    ;(b.props.definition as any).schema({})
    await wait(320)

    expect(animate).toHaveBeenCalledWith(elB, options)
  })

  it('does not mix up options of two plugin instances', async () => {
    animate.mockClear()
    const first = await makeNode('c', createAutoAnimatePlugin({ duration: 1 }, {
      text: ['outer'],
    }))
    const second = await makeNode('d', createAutoAnimatePlugin({ duration: 2 }, {
      text: ['outer'],
    }))
    const elC = render('c', (first.props.definition as any).schema({}))
    const elD = render('d', (second.props.definition as any).schema({}))
    await wait(320)

    expect(animate).toHaveBeenCalledWith(elC, { duration: 1 })
    expect(animate).toHaveBeenCalledWith(elD, { duration: 2 })
  })
})
