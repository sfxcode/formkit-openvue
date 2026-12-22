# FormFileUpload

A FormKit wrapper for OpenVue's FileUpload component with upload progress, file size validation rules and a submit that waits for running uploads.

## Usage
```vue
<script setup>
import { createXhrUploader } from '@sfxcode/formkit-openvue'

const upload = createXhrUploader('/api/upload')
</script>

<template>
  <FormKit
    type="formFileUpload"
    name="documents"
    label="Documents"
    multiple
    :upload="upload"
    validation="maxFileSize:5MB|maxFiles:3"
  />
</template>
```

The form value stays the selected `File` (or `File[]` with `multiple`). With `upload` set, every file is uploaded as soon as it is picked
and a progress bar is shown. The form submit waits for running uploads and is blocked by a failed one. Removing a file aborts its upload.

## Props
| Name       | Type                                              | Description |
|------------|---------------------------------------------------|-------------|
| multiple   | boolean                                           | Allow several files, value is `File[]` |
| accept     | string                                            | Accepted file types |
| mode       | string                                            | `advanced` or `basic` |
| chooseLabel| string                                            | Label of the choose button |
| upload     | `(file, { onProgress, signal }) => Promise`       | Uploads one file, reject to mark it failed |
| uploadDone | `(file, result) => void`                          | Called with the server response of a finished upload |
| pt / ptOptions / unstyled | object / object / boolean          | Pass-through and styling |

`createXhrUploader(url, { method, headers, fieldName, withCredentials })` is a ready-made uploader (multipart POST with progress).

## Validation rules
`maxFileSize:5MB`, `minFileSize:10kb` and `maxFiles:3` are exported as `fileRules` (messages in `fileRuleMessages`, locales `en` and `de`).
Sizes accept bytes or a `b|kb|mb|gb` suffix. An invalid limit (`maxFileSize:5M`) fails closed: every file is rejected and a warning is logged.

They are not registered by default. Add them through the plugin options:

```ts
import { fileRuleMessages, fileRules, FormKitOpenVue } from '@sfxcode/formkit-openvue'

app.use(FormKitOpenVue, {
  rules: fileRules,
  messages: fileRuleMessages, // deep-extends the built-in locales, existing messages are kept
})
```

Custom messages: override single keys, e.g. `messages: { en: { validation: { maxFiles: () => 'Too many' } } }` (merge it over `fileRuleMessages` yourself if you need both).

See [OpenVue FileUpload docs](https://openvue.dev/fileupload) for more details.
