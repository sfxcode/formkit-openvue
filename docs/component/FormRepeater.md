# FormRepeater

A FormKit component for repeating groups of inputs with add, remove, clone, and reorder functionality.

[Live Example on Website](https://formkit-openvue.netlify.app/inputs/repeater)

## Usage
```vue
<FormKit
  type="formRepeater"
  name="items"
  :newItem="{ name: '', value: '' }"
>
  <FormKit type="formInputText" name="name" label="Name" />
  <FormKit type="formInputText" name="value" label="Value" />
</FormKit>
```

### Object-based Example
```vue
<script setup>
const schema = [
  {
    $formkit: 'formRepeater',
    name: 'attacks',
    label: 'Attacks List',
    help: 'Add, clone, move, and delete attacks using the buttons',
    listItemClass: 'flex gap-2',
    groupClass: 'grid grid-cols-8 gap-4',
    buttonGroupClass: 'mt-6 flex gap-1',
    displayCloneButton: true,
    displayAddButton: true,
    displayDeleteButton: true,
    insertButtonLabel: 'Add Attack',
    alwaysDisplayInsertButton: true,
    newItem: { name: '', damage: '' },
    children: [
      {
        $formkit: 'formInputText',
        label: 'Name',
        name: 'name',
        outerClass: 'col-span-5',
      },
      {
        $formkit: 'formInputText',
        label: 'Damage',
        name: 'damage',
        outerClass: 'col-span-3',
      },
    ],
  },
]

const data = {
  attacks: [
    { name: 'Sword', damage: '2D6' },
    { name: 'Dagger', damage: '1D6' },
  ],
}
</script>

<template>
  <FormKit :schema="schema" :data="data" />
</template>
```

## Props

| Name                      | Type      | Default | Description                            |
|---------------------------|-----------|---------|----------------------------------------|
| newItem                   | object    | {}      | Template object for new items          |
| insertButtonLabel         | string    | 'Add Item' | Label for the insert button            |
| insertButtonClass         | string    | ''      | CSS class for insert button            |
| insertButtonSize          | string    | ''      | Size of insert button (small, large)   |
| alwaysDisplayInsertButton | boolean   | false   | Always show insert button              |
| listClass                 | string    | 'formkit-repeater-list' | CSS class for the list container (replaces the default) |
| listItemClass             | string    | 'formkit-repeater-row' | CSS class for each list item (replaces the default) |
| groupClass                | string    | ''      | CSS class for the input group          |
| hideButtonGroup           | boolean   | false   | Hide all action buttons                |
| hideMoveButtons           | boolean   | false   | Hide move up/down buttons              |
| buttonGroupClass          | string    | 'formkit-repeater-buttons' | CSS class for button group (replaces the default) |
| buttonGroupItemClass      | string    | ''      | CSS class applied to each button itself (no wrapper element) |
| buttonSize                | string    | ''      | Size of action buttons                 |
| displayCloneButton        | boolean   | false   | Show clone button                      |
| displayAddButton          | boolean   | false   | Show add button                        |
| displayDeleteButton       | boolean   | true    | Show delete button                     |
| draggable                 | boolean   | false   | Enable drag-and-drop reordering        |
| displayDragHandle         | boolean   | false   | Show drag handle                       |
| dragHandleClass           | string    | ''      | Extra CSS class for the drag handle    |
| dragHandleIconClass       | string    | 'oi oi-bars' | Icon class used inside the drag handle |
| moveUpLabel               | string    | 'Move item up' | Accessible name and tooltip of the move up button |
| moveDownLabel             | string    | 'Move item down' | Accessible name and tooltip of the move down button |
| deleteLabel               | string    | 'Delete item' | Accessible name and tooltip of the delete button |
| cloneLabel                | string    | 'Clone item' | Accessible name and tooltip of the clone button |
| addLabel                  | string    | 'Add item below' | Accessible name and tooltip of the add button |
| undoDelete                | boolean   | false   | Offer to put back the row that was deleted last |
| undoLabel                 | string    | 'Undo'  | Label of the undo button |
| deletedLabel              | string    | 'Item deleted' | Message that is shown with the undo button |
| undoTimeout               | number    | 8000    | Milliseconds the undo is offered, 0 keeps it until another row is deleted |
| buttonVariant             | string    | 'text'  | Variant of the action buttons (`text`, `outlined`, `link`, or `solid` for the filled look) |
| dragHandleLabel           | string    | 'Drag to reorder' | Accessible name of the drag handle |
| dragHandleHint            | string    | 'Use the up and down arrow keys to reorder' | Hidden hint the drag handle points at with `aria-describedby` |
| movedAnnouncement         | string    | 'Moved to position {position} of {total}' | Announced after a keyboard move; `{position}` (1-based) and `{total}` are replaced |

All options are reactive: changing a prop such as `maxItems`, `minItems`, a label or a class after mount takes effect, and a prop set back to `undefined` falls back to its default.

## Keyboard reordering

With `displayDragHandle`, the drag handle is focusable (`role="button"`, `tabindex="0"`). Press `ArrowUp` / `ArrowDown` while it has focus to move the row. The first row cannot move up and the last cannot move down. Focus stays on the moved row's handle, so the keys can be pressed repeatedly, even when `hideMoveButtons` is set. Each move is announced through a polite live region (`movedAnnouncement`). Combinations with `Alt`, `Ctrl`, `Meta` or `Shift` are left to the browser.

## Disabled state

When the repeater is `disabled`, the move, delete, clone, add and insert buttons are disabled, rows are not draggable and the drag handle is no longer a tab stop.

## Accessible button names

The row buttons only show an icon. Each one has an accessible name and a tooltip made of its label and the number of its row, for example `Delete item 2`, so the buttons of different rows can be told apart. Set the label props to change the text, for example to translate it:

```ts
const attacks = {
  $formkit: 'formRepeater',
  name: 'attacks',
  deleteLabel: 'Eintrag löschen', // `Eintrag löschen 2`
  moveUpLabel: 'Eintrag nach oben',
  moveDownLabel: 'Eintrag nach unten',
  cloneLabel: 'Eintrag duplizieren',
  addLabel: 'Eintrag darunter einfügen',
}
```

## Undo of a delete

A row that is deleted is gone at once. Set `undoDelete` and the repeater shows the message `Item deleted` with an `Undo` button for a few seconds. `Undo` puts the row back at the place it had, and only the row that was deleted last can be put back. The bar is part of the repeater and needs no toast or dialog service, and it is announced to screen readers.

```ts
const attacks = {
  $formkit: 'formRepeater',
  name: 'attacks',
  undoDelete: true,
  undoTimeout: 5000, // the undo is offered for 5 seconds
  deletedLabel: 'Eintrag gelöscht',
  undoLabel: 'Rückgängig',
}
```

The row is not put back when the list already has `maxItems` rows.

## Breaking changes in 1.2.0

- **Default layout classes.** Old: `listClass`, `listItemClass` and `buttonGroupClass` were unset, so only `formkit-items` / `formkit-item` were rendered. New: while a prop is unset the list gets `formkit-repeater-list` (flex column, `0.5rem` gap), each row `formkit-repeater-row` (flex row, `align-items: flex-start`, `0.5rem` gap) and the button group `formkit-repeater-buttons` (flex row, `0.25rem` gap, no shrink). A prop you set replaces the default, it is not added to it. To restore the old look, set the prop to an empty string (`list-class=""`) or to your own classes. CSS that targets `.formkit-items` / `.formkit-item` may now compete with the defaults.
- **No wrapper around the action buttons.** Old: each button sat in a `div` that carried `buttonGroupItemClass`. New: the `div` is gone and `buttonGroupItemClass` is applied to the `Button` itself. CSS that targeted the wrapper must target the button (`.p-button`) instead.
- **Quiet action buttons.** Old: the action buttons were filled (solid) unless `buttonVariant` was set. New: `buttonVariant` defaults to `text`. Set `button-variant="solid"` to restore the filled buttons; any other variant (`outlined`, `link`) still works.
- **Drop-target highlight.** Old: a dashed outline plus tint, only on draggable rows. New: a built-in `2px` ring (a `box-shadow`) in the primary colour plus a tint on the row with `formkit-repeater-drop-target`. To change it, override `.formkit-item.formkit-repeater-drop-target` and reset `box-shadow: none` first, otherwise the built-in ring stays. To get the old look back:

```css
.formkit-item.formkit-repeater-drop-target {
  box-shadow: none;
  outline: 1px dashed var(--p-primary-color);
  outline-offset: 2px;
}
```

`buttonSize` and `insertButtonSize` are unchanged: unset keeps the Button's own size.

## Features

- **Add Items**: Insert new items at the beginning or after existing items
- **Remove Items**: Delete items from the list
- **Clone Items**: Duplicate existing items
- **Reorder Items**: Move items up or down in the list
- **Drag and Drop**: Reorder items by dragging list rows when `draggable` is enabled
- **Customizable**: Full control over styling and button visibility

## Example with Custom Styling

```vue
<FormKit
  type="formRepeater"
  name="inventory"
  insertButtonLabel="Add Item"
  listItemClass="flex gap-2 mb-2"
  groupClass="grid grid-cols-12 gap-4"
  buttonGroupClass="flex gap-1"
  :displayCloneButton="false"
  :displayAddButton="false"
  :alwaysDisplayInsertButton="true"
  :newItem="{ item: '', quantity: 1 }"
>
  <FormKit type="formInputText" name="item" label="Item" outerClass="col-span-8" />
  <FormKit type="formInputNumber" name="quantity" label="Qty" outerClass="col-span-4" />
</FormKit>
```

