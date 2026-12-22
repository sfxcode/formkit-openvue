import type { FormKitNode, FormKitTypeDefinition } from '@formkit/core'
import { createInput } from '@formkit/vue'
import { nextTick } from 'vue'
import { useFormKitSchema } from '../composables'
import { clonePlain } from '../utils/clonePlain'

const { addList, addElement, addListGroup, addComponent } = useFormKitSchema()

function addButtonGroup(buttonGroupClass: string = '', buttonGroupItemClass: string = '', buttonSize: string, buttonVariant: string, render: string = 'true') {
  // The buttons only show an icon, so each gets the name that screen readers and the tooltip show: its label
  // with the number of its row (`Delete item 2`), as the rows have the same buttons.
  const addActionButtonComponent = (onClick: string = '', icon: string = '', severity: string = '', render: string = 'true', disabled: string = 'false', label: string = ''): object => {
    const name = `${label} + " " + ($index + 1)`
    // buttonGroupItemClass lands on the button itself (no wrapper element).
    return addComponent('Button', {
      'onClick': onClick,
      icon,
      severity,
      disabled,
      'size': buttonSize,
      'variant': buttonVariant,
      'class': buttonGroupItemClass,
      'aria-label': name,
      'title': name,
    }, render)
  }

  return addElement('div', [
    addActionButtonComponent('$moveNodeUp($node.parent, $index)', 'oi oi-arrow-up', 'secondary', '$renderMoveButtons', '$disabled || $index === 0', '$moveUpLabel'),
    addActionButtonComponent('$removeNode($node.parent, $index)', 'oi oi-trash', 'danger', '$displayDeleteButton', '$disabled || $node.parent.value.length === $minItems', '$deleteLabel'),
    addActionButtonComponent('$cloneNode($node.parent, $index)', 'oi oi-clone', '', '$displayCloneButton', '$disabled || $node.parent.value.length > $maxItems -1', '$cloneLabel'),
    addActionButtonComponent('$addNode($node.parent, $index)', 'oi oi-plus', '', '$displayAddButton', '$disabled || $node.parent.value.length > $maxItems -1', '$addLabel'),
    addActionButtonComponent('$moveNodeDown($node.parent, $index)', 'oi oi-arrow-down', 'secondary', '$renderMoveButtons', '$disabled || $index === $node.parent.value.length -1', '$moveDownLabel'),
  ], { class: buttonGroupClass }, render)
}

function addInsertButton(label: string = 'Add Item', icon: string = 'i-lucide-plus', styleClass: string = '', buttonSize: string, render: string = 'true') {
  return addElement('div', [
    addComponent('Button', {
      onClick: '$insertNode($node)',
      label,
      icon,
      size: buttonSize,
      disabled: '$disabled || $node.value.length > $maxItems -1',
    }),
  ], { class: styleClass }, render)
}

// A deleted row can be put back for a while. The status region exists as long as the undo is enabled, so
// screen readers announce the message when it appears.
function addUndoBar(render: string = 'true') {
  return addElement('div', [
    addElement('div', [
      addElement('span', ['$deletedLabel']),
      addComponent('Button', {
        onClick: '$undoRemoveNode($node)',
        label: '$undoLabel',
        size: 'small',
        variant: 'text',
      }),
    ], { class: 'formkit-repeater-undo' }, '$removedItem'),
  ], { 'role': 'status', 'aria-live': 'polite' }, render)
}

function addDragHandle(handleClass: string = '', iconClass: string = '', render: string = 'true') {
  return addElement('span', [
    addElement('i', [], { class: iconClass }),
  ], {
    'class': handleClass,
    'aria-label': '$dragHandleLabel',
    'aria-describedby': '$dragHintId',
    'aria-keyshortcuts': 'ArrowUp ArrowDown',
    'role': 'button',
    'tabindex': '$getHandleTabindex()',
    'onKeydown': '$handleDragHandleKeydown($node.parent, $index)',
  }, render)
}

export const formRepeaterDefinition: FormKitTypeDefinition = createInput(
  addElement('div', [
    // Rendered once per repeater: a polite live region for keyboard moves and the hint the drag handles describe.
    addElement('span', '$announcement', {
      'class': 'formkit-repeater-sr-only',
      'role': 'status',
      'aria-live': 'polite',
      'aria-atomic': 'true',
      'id': '$liveRegionId',
    }),
    addElement('span', '$dragHandleHint', { class: 'formkit-repeater-sr-only', id: '$dragHintId' }),
    addList('$listName', [
      addInsertButton('$insertButtonLabel', 'oi oi-plus', '$insertButtonClass', '$insertButtonSize', '$node.children.length == 0 || $alwaysDisplayInsertButton'),
      addListGroup([
        addElement('div', [
          addDragHandle('$internalDragHandleClass', '$dragHandleIconClass', '$renderDragHandle'),
          { children: '$slots.default' },
          addButtonGroup('$buttonGroupClass', '$buttonGroupItemClass', '$buttonSize', '$buttonVariant', '$renderButtons'),
        ], {
          id: '$getListItemId($index)',
          class: '$getListItemClass($index)',
          draggable: '$draggable && $disabled !== true',
          onDragstart: '$dragNodeStart($node.parent, $index)',
          onDragenter: '$dragNodeOver($index)',
          onDragover: '$dragNodeOver($index)',
          onDragleave: '$dragNodeLeave($index)',
          onDrop: '$dropNode($node.parent, $index)',
          onDragend: '$dragNodeEnd',
        }),
      ], true, {}),
      addUndoBar('$undoDelete'),
    ], true, 'true', { value: '$value', validation: '$repeaterValidation' }),
  ], { class: '$internalListClass', id: '$internalListId' }, true),
  {
    props: [
      'insertButtonLabel',
      'insertButtonClass',
      'insertButtonSize',
      'alwaysDisplayInsertButton',
      'newItem',
      'listClass',
      'listItemClass',
      'hideButtonGroup',
      'hideMoveButtons',
      'buttonGroupClass',
      'buttonGroupItemClass',
      'buttonSize',
      'displayCloneButton',
      'displayAddButton',
      'displayDeleteButton',
      'minItems',
      'maxItems',
      'moveUpLabel',
      'moveDownLabel',
      'deleteLabel',
      'cloneLabel',
      'addLabel',
      'undoDelete',
      'undoLabel',
      'deletedLabel',
      'undoTimeout',
      'displayDragHandle',
      'draggable',
      'dragHandleClass',
      'dragHandleIconClass',
      'buttonVariant',
      'dragHandleLabel',
      'dragHandleHint',
      'movedAnnouncement',
    ],
    features: [addRepeaterHandler],
  },
)

function addRepeaterHandler(node: FormKitNode): void {
  // The repeater and its inner list are two children of the form with the same name. For such duplicates
  // FormKit never pushes a value into them, it only collects theirs, so a changed `data` or `form.input()`
  // did not reach the rows. `mergeStrategy` makes FormKit treat them like ordinary children.
  const setMergeStrategy = (target: FormKitNode): void => {
    // typed as the 'synced' option of a form config; any truthy value turns it on for a node
    (target.props as Record<string, unknown>).mergeStrategy = true
  }
  setMergeStrategy(node)
  const markInnerList = (child: FormKitNode): void => {
    if (child.type === 'list' && child.name === node.name)
      setMergeStrategy(child)
  }
  node.on('created', () => {
    const parent = node.parent
    if (!parent)
      return
    parent.children.forEach(child => markInnerList(child as FormKitNode))
    parent.on('child', ({ payload }) => markInnerList(payload as FormKitNode))
  })
  const swapElements = (array: any[], index1: number, index2: number) => {
    const copy = [...array]
    copy.splice(index2, 0, copy.splice(index1, 1)[0])
    return copy
  }

  node.on('created', () => {
    if (node.context) {
      let dragStartIndex: number | null = null
      // Deep-cloned per row, so rows never share a nested array/object with each other or with
      // the `newItem` prop. Read on every call: a `newItem` changed after mount reaches new rows.
      const makeNewItem = (): object => clonePlain(node.context?.newItem || {})

      // Makes the list and row element ids unique per repeater instance. Not random: a server-rendered
      // page and its hydration create the repeater twice, and an id that differs between the two
      // is a hydration mismatch. FormKit's node id is unique per node and the same on both sides.
      const instanceId = String(node.props.id ?? node.name)

      // lives on the (reactive) context, so the drop-target class re-renders while dragging
      const context = node.context
      context.dragOverIndex = null

      // the row that was deleted last, which can be put back until the timeout is over
      let undoTimer: ReturnType<typeof setTimeout> | undefined
      const forgetRemoved = (): void => {
        clearTimeout(undoTimer)
        undoTimer = undefined
        context.removedItem = undefined
      }
      node.on('destroying', () => clearTimeout(undoTimer))

      node.context.listName = node.name
      node.context.internalListId = `formkit-items-${instanceId}`
      node.context.dragHintId = `formkit-hint-${instanceId}`
      node.context.liveRegionId = `formkit-live-${instanceId}`
      node.context.announcement = ''

      // Everything with a default is derived from `node.props` and recomputed on every matching
      // `prop:*` event, so a changed option (e.g. a reactive `:max-items`) reaches the rows and a prop
      // set back to `undefined` falls back to its default.
      const labelDefaults: Record<string, string> = {
        moveUpLabel: 'Move item up',
        moveDownLabel: 'Move item down',
        deleteLabel: 'Delete item',
        cloneLabel: 'Clone item',
        addLabel: 'Add item below',
        undoLabel: 'Undo',
        deletedLabel: 'Item deleted',
        dragHandleLabel: 'Drag to reorder',
        dragHandleHint: 'Use the up and down arrow keys to reorder',
        movedAnnouncement: 'Moved to position {position} of {total}',
      }
      const syncDerivedOptions = (): void => {
        const props = node.props as Record<string, any>
        const ctx = context
        ctx.insertButtonSize = props.insertButtonSize || ''
        ctx.buttonSize = props.buttonSize || ''
        // action buttons are quiet (`text`) unless a variant is set; `solid` restores the filled look
        ctx.buttonVariant = props.buttonVariant === 'solid'
          ? undefined
          : props.buttonVariant || 'text'
        // default layout classes apply only while the matching prop is unset; a set prop replaces them
        ctx.buttonGroupClass = props.buttonGroupClass ?? 'formkit-repeater-buttons'
        ctx.buttonGroupItemClass = props.buttonGroupItemClass ?? ''
        ctx.renderButtons = !props.hideButtonGroup
        ctx.renderMoveButtons = !props.hideMoveButtons
        ctx.draggable = !!props.draggable
        ctx.renderDragHandle = !!props.displayDragHandle
        ctx.dragHandleIconClass = props.dragHandleIconClass || 'oi oi-bars'
        ctx.internalDragHandleClass = props.dragHandleClass
          ? `formkit-repeater-drag-handle ${props.dragHandleClass}`
          : 'formkit-repeater-drag-handle'
        ctx.internalListClass = `formkit-items ${props.listClass ?? 'formkit-repeater-list'}`.trim()
        ctx.internalListItemClass = `formkit-item ${props.listItemClass ?? 'formkit-repeater-row'}`.trim()
        for (const [key, fallback] of Object.entries(labelDefaults))
          ctx[key] = props[key] ?? fallback
        ctx.undoDelete = !!props.undoDelete
        ctx.undoTimeout = props.undoTimeout !== undefined
          ? Number(props.undoTimeout)
          : 8000
        ctx.minItems = props.minItems ?? 0
        ctx.maxItems = props.maxItems ?? Number.POSITIVE_INFINITY
        // `+` keeps the rule running on an empty list: FormKit skips every other rule on an empty
        // value, so a repeater below its `minItems` would otherwise pass as valid.
        ctx.repeaterValidation = [
          ['+length', ctx.minItems, ctx.maxItems],
        ]
      }
      syncDerivedOptions()
      for (const prop of [
        'insertButtonSize',
        'buttonSize',
        'buttonVariant',
        'hideButtonGroup',
        'hideMoveButtons',
        'draggable',
        'displayDragHandle',
        'dragHandleIconClass',
        'dragHandleClass',
        'listClass',
        'listItemClass',
        'buttonGroupClass',
        'buttonGroupItemClass',
        'undoDelete',
        'undoTimeout',
        'minItems',
        'maxItems',
        ...Object.keys(labelDefaults),
      ])
        node.on(`prop:${prop}`, syncDerivedOptions)
      node.context.removedItem = undefined
      // the drag handle is a tab stop only while the repeater is usable
      node.context.getHandleTabindex = (): number => node.context?.disabled
        ? -1
        : 0

      node.context.getListItemClass = (index: number): string => {
        if (context.dragOverIndex === index && dragStartIndex !== index)
          return `${node.context?.internalListItemClass} formkit-repeater-drop-target`
        return node.context?.internalListItemClass?.toString() ?? ''
      }

      node.context.getListItemId = (index: number): string => {
        return `formkit-item-${index}-${instanceId}`
      }

      node.context.insertNode = (parentNode: any) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          const newArray: any[] = [
            makeNewItem(),
            ...parentNode.value,
          ]
          parentNode.input(newArray, false)
        }
      }
      node.context.removeNode = (parentNode: any, index: number) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          const removed = clonePlain(parentNode._value[index])
          parentNode.input(parentNode._value.filter((_: any, i: number): boolean => i !== index), false)
          if (context.undoDelete) {
            clearTimeout(undoTimer)
            context.removedItem = { index, item: removed }
            // a timeout of 0 keeps the undo until another row is deleted or it is used
            const timeout = Number(context.undoTimeout)
            undoTimer = timeout > 0
              ? setTimeout(forgetRemoved, timeout)
              : undefined
          }
        }
      }
      node.context.undoRemoveNode = (parentNode: any) => (): void => {
        const removed = context.removedItem as { index: number, item: unknown } | undefined
        if (removed && parentNode && Array.isArray(parentNode._value) && parentNode._value.length < Number(context.maxItems)) {
          const array: any[] = [...parentNode.value]
          array.splice(Math.min(removed.index, array.length), 0, clonePlain(removed.item))
          parentNode.input(array, false)
        }
        forgetRemoved()
      }
      node.context.addNode = (parentNode: any, index: number) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          const array: any[] = [...parentNode.value]
          array.splice(index + 1, 0, makeNewItem())
          parentNode.input(array, false)
        }
      }
      node.context.cloneNode = (parentNode: any, index: number) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          const array: any[] = [...parentNode.value]
          array.splice(index + 1, 0, clonePlain(array[index]))
          parentNode.input(array, false)
        }
      }
      node.context.moveNodeUp = (parentNode: any, index: number) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          if (index > 0)
            parentNode.input(swapElements(parentNode.value, index - 1, index), false)
        }
      }
      node.context.moveNodeDown = (parentNode: any, index: number) => (): void => {
        if (parentNode && Array.isArray(parentNode._value)) {
          if (index < parentNode.value.length - 1)
            parentNode.input(swapElements(parentNode.value, index, index + 1), false)
        }
      }
      // Keyboard reordering for the drag handle. Reuses the move-button handlers, then refocuses the handle
      // by row index: rows are patched in place, so the handle that had focus now belongs to the row
      // that took the moved item's place.
      node.context.handleDragHandleKeydown = (parentNode: any, index: number) => (event?: KeyboardEvent): void => {
        // Space on a role="button" would scroll the page; it has no action here.
        if (event?.key === ' ' || event?.key === 'Spacebar') {
          event.preventDefault()
          return
        }
        if (event?.key !== 'ArrowUp' && event?.key !== 'ArrowDown')
          return
        // leave browser/assistive-tech shortcuts alone, and do nothing when disabled
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || node.context?.disabled)
          return
        event.preventDefault()
        const length = Array.isArray(parentNode?.value)
          ? parentNode.value.length
          : 0
        const target = event.key === 'ArrowUp'
          ? index - 1
          : index + 1
        if (target < 0 || target >= length)
          return
        const name = event.key === 'ArrowUp'
          ? 'moveNodeUp'
          : 'moveNodeDown'
        ;(context[name] as (p: any, i: number) => () => void)(parentNode, index)()
        context.announcement = String(context.movedAnnouncement)
          .replace('{position}', String(target + 1))
          .replace('{total}', String(length))
        nextTick(() => {
          // no document while rendering on the server
          if (typeof document === 'undefined')
            return
          const row = document.getElementById(`formkit-item-${target}-${instanceId}`)
          row?.querySelector<HTMLElement>('.formkit-repeater-drag-handle')?.focus()
        })
      }
      node.context.dragNodeStart = (_parentNode: any, index: number) => (event?: DragEvent): void => {
        // ignore drags that began on a descendant (inner repeater row, selected text)
        if (event && event.target !== event.currentTarget)
          return
        event?.stopPropagation?.()
        dragStartIndex = index
        if (event?.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', String(index))
        }
      }
      node.context.dragNodeOver = (targetIndex: number) => (event?: DragEvent): void => {
        // a drag started by another (e.g. nested) repeater is none of our business
        if (dragStartIndex === null)
          return
        event?.preventDefault()
        event?.stopPropagation?.()
        context.dragOverIndex = targetIndex
        if (event?.dataTransfer)
          event.dataTransfer.dropEffect = 'move'
      }
      node.context.dragNodeLeave = (targetIndex: number) => (event?: DragEvent): void => {
        // moving onto a child element fires dragleave on the row; the pointer is still inside
        const current = event?.currentTarget as Node | null | undefined
        if (current && event?.relatedTarget instanceof Node && current.contains(event.relatedTarget))
          return
        if (context.dragOverIndex === targetIndex)
          context.dragOverIndex = null
      }
      node.context.dropNode = (parentNode: any, targetIndex: number) => (event?: DragEvent): void => {
        if (dragStartIndex === null)
          return
        event?.preventDefault()
        event?.stopPropagation?.()
        if (!parentNode || !Array.isArray(parentNode._value)) {
          context.dragOverIndex = null
          return
        }

        const sourceFromEvent = Number.parseInt(event?.dataTransfer?.getData('text/plain') || '', 10)
        const sourceIndex = Number.isInteger(sourceFromEvent)
          ? sourceFromEvent
          : dragStartIndex

        if (sourceIndex === null || sourceIndex === targetIndex) {
          context.dragOverIndex = null
          return
        }
        if (sourceIndex < 0 || sourceIndex >= parentNode.value.length) {
          context.dragOverIndex = null
          return
        }

        parentNode.input(swapElements(parentNode.value, sourceIndex, targetIndex), false)
        dragStartIndex = null
        context.dragOverIndex = null
      }
      node.context.dragNodeEnd = (): void => {
        dragStartIndex = null
        context.dragOverIndex = null
      }
    }
  })
}
