import type { FormKitNode } from '@formkit/core'

function trim(value: unknown) {
  return typeof value === 'string'
    ? value.trim()
    : value
}

// A custom FormKit plugin, registered through the `plugins` module option.
// - values the node is created with (the form data) are trimmed right away
// - what the user types is trimmed when the field loses focus: trimming on every keystroke would not
//   change the model for a leading space, so the field would keep showing the spaces it removed
export default function trimPlugin(node: FormKitNode) {
  if (node.props.type !== 'formInputText')
    return

  node.hook.input((value, next) => next(node.isCreated
    ? value
    : trim(value)))

  node.on('created', () => {
    const handlers = node.context?.handlers
    const blur = handlers?.blur
    if (!handlers)
      return
    handlers.blur = (event?: Event) => {
      const value = node.value
      if (typeof value === 'string' && value !== value.trim())
        node.input(value.trim())
      return blur?.(event as Event)
    }
  })
}
