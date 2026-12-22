import type { FormKitNode } from '@formkit/core'

// a custom FormKit plugin, registered through the `plugins` module option
export default function trimPlugin(node: FormKitNode) {
  if (node.props.type === 'formInputText') {
    node.hook.input((value, next) => next(typeof value === 'string'
      ? value.trim()
      : value))
  }
}
