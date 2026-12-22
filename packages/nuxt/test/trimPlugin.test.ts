import { createNode } from '@formkit/core'
import { describe, expect, it, vi } from 'vitest'
import trimPlugin from '../playground/app/formkit/trimPlugin'

// stands in for the Vue bindings, which give the node a context with the DOM handlers when it is created
const originalBlur = vi.fn()
function fakeBindings(node: any) {
  node.on('created', () => {
    node.context = {
      handlers: {
        blur: originalBlur,
      },
    }
  })
}

function makeNode(value: unknown, type = 'formInputText') {
  return createNode({
    type: 'input',
    value,
    plugins: [fakeBindings, trimPlugin],
    props: { type },
  }) as any
}

describe('trimPlugin', () => {
  it('trims the value the node is created with', () => {
    expect(makeNode('  Ada  ').value).toBe('Ada')
  })

  it('keeps what the user types until the field loses focus, then trims model and field', async () => {
    const node = makeNode('Ada')
    await node.input('  Lovelace ')
    expect(node.value).toBe('  Lovelace ')
    await node.context.handlers.blur(new Event('blur'))
    await new Promise(resolve => setTimeout(resolve, 30))
    expect(node.value).toBe('Lovelace')
  })

  it('still calls the original blur handler', async () => {
    originalBlur.mockClear()
    const node = makeNode('x')
    const event = new Event('blur')
    await node.context.handlers.blur(event)
    expect(originalBlur).toHaveBeenCalledWith(event)
  })

  it('leaves other input types and non-string values alone', () => {
    expect(makeNode('  keep  ', 'formSelect').value).toBe('  keep  ')
    expect(makeNode(5).value).toBe(5)
  })
})
