<script setup lang='ts'>
import { createXhrUploader } from '../../../src'

// Demo uploader: simulates progress, replace with createXhrUploader('/api/upload').
void createXhrUploader
function upload(_file: File, { onProgress }: { onProgress: (p: number) => void }) {
  return new Promise<void>((resolve) => {
    let p = 0
    const t = setInterval(() => {
      p += 20
      onProgress(p)
      if (p >= 100) {
        clearInterval(t)
        resolve()
      }
    }, 300)
  })
}

const formAttributes = 'multiple, accept, upload, uploadDone'
const schema = [
  {
    $formkit: 'formFileUpload',
    name: 'documents',
    label: 'Documents',
    multiple: true,
    upload,
  },
]

const data = { }
</script>

<template>
  <div>
    <OpenVueInput
      header="FormFileUpload" :schema="schema" :data="data"
      :form-attributes="formAttributes"
    />
  </div>
</template>
