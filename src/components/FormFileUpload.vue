<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { FileUploadProps } from 'openvue/fileupload'
import type { PropType } from 'vue'
import type { FileUploader } from '../utils/uploadFile'
import { createMessage } from '@formkit/core'
import FileUpload from 'openvue/fileupload'
import ProgressBar from 'openvue/progressbar'
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useFormKitInput } from '../composables'
import { formatFileSize } from '../utils/fileRules'

export interface FormFileUploadProps {
  unstyled?: FileUploadProps['unstyled']
  ptOptions?: FileUploadProps['ptOptions']
  pt?: FileUploadProps['pt']
  multiple?: FileUploadProps['multiple']
  accept?: FileUploadProps['accept']
  mode?: FileUploadProps['mode']
  chooseLabel?: FileUploadProps['chooseLabel']
  /**
   * Uploads each selected file as soon as it is picked and shows a progress bar.
   * See `createXhrUploader`. The form value stays the `File`(s); the submit
   * waits for running uploads and is blocked by a failed one.
   */
  upload?: FileUploader
  /** Called with each file's server response once its upload succeeds. */
  uploadDone?: (file: File, result: unknown) => void
}

type UploadState = 'uploading' | 'done' | 'error'
interface UploadEntry { file: File, percent: number, state: UploadState, error?: string, controller: AbortController }

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormFileUploadProps>,
    required: true,
  },
})

const { validSlotNames, unstyled, isInvalid, handleBlur } = useFormKitInput(props.context)

const UPLOAD_KEY = 'validating'
const UPLOAD_SOURCE = 'file-upload'

// Keyed by File identity: re-picking the same file keeps its finished upload.
const entries = reactive(new Map<File, UploadEntry>())
const entryList = computed(() => [
  ...entries.values(),
])

function selectedFiles(): File[] {
  const v = props.context.value as unknown
  return (Array.isArray(v)
    ? v
    : [v]).filter((f): f is File => typeof File !== 'undefined' && f instanceof File)
}

const isUploading = () => entryList.value.some(e => e.state === 'uploading')

function markUploading(): void {
  const node = props.context.node
  if (!node.store[UPLOAD_KEY]) {
    node.store.set(createMessage({
      type: 'state',
      blocking: true,
      visible: false,
      value: true,
      key: UPLOAD_KEY,
      meta: { source: UPLOAD_SOURCE },
    }))
  }
}

// FormKit's submit awaits the `validating` state message, so holding it while uploads
// run makes submit wait. FormKit's rule validation shares the key and removes it when
// the rules finish, so re-assert it while an upload is still running.
const removedReceipt = props.context.node.on('message-removed', ({ payload }) => {
  if (payload.key === UPLOAD_KEY && payload.meta.source !== UPLOAD_SOURCE && isUploading())
    markUploading()
})

function syncBlocking(): void {
  const node = props.context.node
  if (isUploading())
    markUploading()
  else if (node.store[UPLOAD_KEY]?.meta.source === UPLOAD_SOURCE)
    node.store.remove(UPLOAD_KEY)

  // Not `type: 'validation'`: FormKit drops validation messages when the `validation` prop changes.
  const failed = entryList.value.find(e => e.state === 'error')
  if (failed) {
    node.store.set(createMessage({
      type: 'error',
      blocking: true,
      visible: true,
      value: `${failed.file.name}: ${failed.error}`,
      key: 'uploadFailed',
    }))
  }
  else {
    node.store.remove('uploadFailed')
  }
}

async function start(file: File): Promise<void> {
  const upload = props.context.upload
  if (!upload || entries.has(file))
    return
  const entry = reactive<UploadEntry>({
    file,
    percent: 0,
    state: 'uploading',
    controller: new AbortController(),
  })
  entries.set(file, entry)
  syncBlocking()
  const isStale = () => entry.controller.signal.aborted || entries.get(file) !== entry
  let result: unknown
  try {
    result = await upload(file, {
      onProgress: p => entry.percent = p,
      signal: entry.controller.signal,
    })
  }
  catch (e) {
    if (isStale())
      return
    entry.state = 'error'
    entry.error = e instanceof Error
      ? e.message
      : 'Upload failed'
    syncBlocking()
    return
  }
  if (isStale())
    return
  entry.percent = 100
  entry.state = 'done'
  syncBlocking()
  try {
    props.context.uploadDone?.(file, result)
  }
  catch (e) {
    console.error('[formkit-openvue] uploadDone threw:', e)
  }
}

watch(selectedFiles, (files) => {
  for (const [file, entry] of entries) {
    if (!files.includes(file)) {
      entry.controller.abort()
      entries.delete(file)
    }
  }
  files.forEach(start)
  syncBlocking()
}, { immediate: true })

onBeforeUnmount(() => {
  props.context.node.off(removedReceipt)
  entries.forEach(e => e.controller.abort())
  entries.clear()
  syncBlocking()
})

// openvue's FileUpload keeps its own list (advanced mode appends every pick). Setting
// `files` directly and `clear()` (which emits `clear`) are used to keep it in line with the value.
const uploader = ref<{ files?: File[], clear?: () => void } | null>(null)
let clearing = false

function setFiles(files: File[]) {
  const list = [...files]
  props.context.node.input(props.context.multiple ? list : list[0])
}

function onSelect(files: File[]) {
  if (!props.context.multiple && files.length > 1) {
    // Single mode: the newest pick replaces the previous one, in the widget and in the value.
    const newest = files[files.length - 1]
    if (uploader.value)
      uploader.value.files = [newest]
    setFiles([newest])
    return
  }
  setFiles(files)
}

function onClear() {
  if (!clearing)
    setFiles([])
}

// A form reset (value becomes empty) must also empty the widget's own file list.
watch(selectedFiles, (files) => {
  if (files.length || !uploader.value?.files?.length)
    return
  clearing = true
  try {
    uploader.value.clear?.()
  }
  finally {
    clearing = false
  }
})
</script>

<template>
  <div class="p-formkit">
    <FileUpload
      :id="context.id"
      ref="uploader"
      v-bind="context?.attrs"
      :name="context.node.name"
      :disabled="!!context?.disabled"
      :multiple="context.multiple"
      :accept="context.accept"
      :mode="context.mode"
      :choose-label="context.chooseLabel"
      :auto="false"
      custom-upload
      :show-upload-button="false"
      :show-cancel-button="false"
      :style="context?.attrs.style"
      :class="[context?.attrs?.class, { 'p-invalid': isInvalid }]"
      :pt="context.pt"
      :pt-options="context.ptOptions"
      :unstyled="unstyled"
      @select="onSelect($event.files)"
      @remove="setFiles($event.files)"
      @clear="onClear"
      @blur="handleBlur"
    >
      <template v-for="slotName in validSlotNames" :key="slotName" #[slotName]="slotProps">
        <component :is="context?.slots[slotName]" v-bind="{ ...context, ...slotProps }" />
      </template>
    </FileUpload>
    <ul v-if="entryList.length" class="form-file-upload-progress">
      <li v-for="entry in entryList" :key="entry.file.name + entry.file.size + entry.file.lastModified">
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem">
          <span>{{ entry.file.name }} ({{ formatFileSize(entry.file.size) }})</span>
          <span v-if="entry.state === 'error'">{{ entry.error }}</span>
          <span v-else>{{ entry.percent }}%</span>
        </div>
        <ProgressBar :value="entry.percent" :show-value="false" style="height: 0.4rem" />
      </li>
    </ul>
  </div>
</template>
