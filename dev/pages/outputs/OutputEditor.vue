<script setup lang='ts'>
const formAttributes = ''
const customAttributes = 'contentType, sanitizeOptions, jsonIndent'

const schema
  = [
    { $formkit: 'formOutputEditor', name: 'html', label: 'HTML (default, sanitized)' },
    {
      $formkit: 'formOutputEditor',
      name: 'markdown',
      label: 'Markdown',
      contentType: 'markdown',
    },
    {
      $formkit: 'formOutputEditor',
      name: 'json',
      label: 'JSON',
      contentType: 'json',
    },
    { $formkit: 'formOutputEditor', name: 'evil', label: 'Unsafe HTML (scripts and handlers removed)' },
  ]

const data = {
  html: '<h3>Title</h3><p>Some <strong>bold</strong>, <em>italic</em> and <u>underlined</u> text.</p>',
  markdown: '# Title\n\nSome **bold**, *italic* and ++underlined++ text.\n\n- one\n- two',
  json: {
    ops: [
      { insert: 'Hello\n' },
    ],
  },
  evil: '<p onclick="alert(1)">Hi</p><script>alert(1)<\/script><a href="javascript:alert(1)">x</a>',
}
</script>

<template>
  <div>
    <OpenVueOutput
      header="FormOutputEditor" :schema="schema" :data="data"
      :form-attributes="formAttributes" :custom-attributes="customAttributes"
    />
  </div>
</template>
