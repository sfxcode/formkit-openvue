import type { FormKitNode } from '@formkit/core'

function trim(value: unknown) {
  return typeof value === 'string'
    ? value.trim()
    : value
}

// A custom FormKit plugin, registered through the `plugins` module option.
// - the model is trimmed on every input (and for the value the node is created with), so previews show the clean value
// - the typed text is cleaned when the field loses focus: a trimmed leading space leaves the model unchanged,
//   so the DOM input has to be synced by hand
export default function trimPlugin(node: FormKitNode) {
  if (node.props.type !== 'formInputText')
    return

  node.hook.input((value, next) => next(trim(value)))

  node.on('created', () => {
    const handlers = node.context?.handlers
    const blur = handlers?.blur
    if (!handlers)
      return
    handlers.blur = (event?: Event) => {
      const target = event?.target
      if (target instanceof HTMLInputElement && typeof node.value === 'string' && target.value !== node.value)
        target.value = node.value
      return blur?.(event as Event)
    }
  })
}
