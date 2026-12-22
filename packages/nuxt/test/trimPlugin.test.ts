// @vitest-environment happy-dom
import { createNode } from '@formkit/core'
import { describe, expect, it, vi } from 'vitest'
import trimPlugin from '../playground/app/formkit/trimPlugin'

const originalBlur = vi.fn()

// stands in for the Vue bindings, which give the node a context with the DOM handlers when it is created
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

  it('trims what the user types in the model', async () => {
    const node = makeNode('Ada')
    await node.input('  Lovelace ')
    expect(node.value).toBe('Lovelace')
  })

  it('syncs the DOM input with the trimmed model on blur and calls the original handler', async () => {
    const node = makeNode('Ada')
    originalBlur.mockClear()
    const input = document.createElement('input')
    input.value = '  Ada '
    const event = { target: input } as unknown as Event
    await node.context.handlers.blur(event)
    expect(input.value).toBe('Ada')
    expect(originalBlur).toHaveBeenCalledWith(event)
  })

  it('leaves other input types and non-string values alone', () => {
    expect(makeNode('  keep  ', 'formSelect').value).toBe('  keep  ')
    expect(makeNode(5).value).toBe(5)
  })
})
