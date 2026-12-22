# FormOutputEditor

Read-only rendering of the content produced by an editor (OpenVue's `Editor` stores HTML). The value is shown as sanitized HTML, as markdown or as JSON.

## Usage
```vue
<FormKit type="formOutputEditor" v-model="html" />

<FormKit type="formOutputEditor" v-model="md" content-type="markdown" />

<FormKit type="formOutputEditor" v-model="data" content-type="json" :json-indent="4" />
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `contentType` | `'html' \| 'markdown' \| 'json'` | `'html'` | Format of the stored value |
| `sanitizeOptions` | `Record<string, unknown>` | | [DOMPurify](https://github.com/cure53/DOMPurify) options merged over the safe defaults |
| `jsonIndent` | `number` | `2` | Indentation of the json output |

## Safety

HTML and markdown are never rendered as is. The markup is sanitized with DOMPurify using a prose whitelist
(headings, lists, tables, links, images, code, ...). Scripts, iframes, forms, event handlers,
`javascript:` URLs, `style` and `class` attributes are removed. Raw HTML inside markdown goes through the same filter.
`<input>` only survives as a disabled checkbox (task lists). Without a DOM (SSR) nothing is rendered until the client mounts.

Markdown understands `++text++` as underline (the way editors serialize it); code and link targets are left untouched.

DOMPurify and `marked` are loaded lazily on first use, JSON output needs neither.
