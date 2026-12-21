import type { FormKitExtendableSchemaRoot, FormKitNode } from '@formkit/core'

export function addFormAsteriskPlugin(node: FormKitNode): void {
  if (!/^form[A-Z]/.test(node.props.type) || node.props.type.startsWith('formOutput'))
    return

  node.on('created', () => {
    if (node.props.definition?.schema) {
      const schemaFn = node.props.definition?.schema as FormKitExtendableSchemaRoot
      node.props.definition!.schema = (sectionsSchema = {}) => {
        const asterisk = {
          children: [
            '$label',
            {
              $el: 'span',
              if: '$state.required',
              attrs: {
                class: 'p-formkit-asterisk',
              },
              children: ['*'],
            },
          ],
        }
        // Extend (not replace) the consumer's label section; consumer keys win.
        const consumerLabel = sectionsSchema.label
        const label = consumerLabel && typeof consumerLabel === 'object'
          ? {
              ...asterisk,
              ...consumerLabel,
            }
          : asterisk

        return schemaFn({ ...sectionsSchema, label })
      }
    }
  })
}
