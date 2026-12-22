import { createInput } from '@formkit/vue'
import { defineComponent, h, resolveComponent } from 'vue'

// a minimal custom input, registered through the `inputs` module option
const Counter = defineComponent({
  props: {
    context: { type: Object, required: true },
  },
  // an OpenVue Button (registered globally by the module)
  setup: props => () => h(resolveComponent('Button'), {
    type: 'button',
    severity: 'secondary',
    size: 'small',
    label: `Count: ${props.context._value ?? 0}`,
    onClick: () => props.context.node.input((Number(props.context._value) || 0) + 1),
  }),
})

export default createInput(Counter)
