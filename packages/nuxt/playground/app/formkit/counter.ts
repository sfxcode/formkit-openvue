import { createInput } from '@formkit/vue'
import { defineComponent, h } from 'vue'

// a minimal custom input, registered through the `inputs` module option
const Counter = defineComponent({
  props: {
    context: { type: Object, required: true },
  },
  setup: props => () => h('button', {
    type: 'button',
    onClick: () => props.context.node.input((Number(props.context._value) || 0) + 1),
  }, `Count: ${props.context._value ?? 0}`),
})

export default createInput(Counter)
