<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { addElement } = useFormKitSchema()

// ---- hero / setup: static code strings
const install = 'pnpm add @sfxcode/nuxt-openvue-formkit'
const modulesLine = 'modules: [\'@openvue/nuxt-module\', \'@sfxcode/nuxt-openvue-formkit\']'
const inputsOption = 'inputs: { counter: \'~/formkit/counter\' }'
const pluginsOption = 'plugins: [\'~/formkit/trimPlugin\']'
const counterExcerpt = 'export default createInput(Counter) // an OpenVue Button'
const pluginExcerpt = 'node.hook.input((value, next) => next(node.isCreated ? value : value.trim()))'
const optionsCode = `formkitOpenVue: {
  locales: ['de', 'en', 'fr'],
  locale: 'en',
  inputs: { counter: '~/formkit/counter' },
  plugins: ['~/formkit/trimPlugin'],
}`

const heroTags = computed(() => [
  'tagZero',
  'tagSsr',
  'tagI18n',
  'tagAppearance',
  'tagInputs',
  'tagPlugins',
].map(key => t(`app.hero.${key}`)))

const features = computed(() => [
  {
    icon: 'oi oi-bolt',
    title: t('app.feat.zero'),
    text: t('app.feat.zeroText'),
    href: '#setup',
  },
  {
    icon: 'oi oi-server',
    title: t('app.feat.ssr'),
    text: t('app.feat.ssrText'),
    href: '#form',
  },
  {
    icon: 'oi oi-list',
    title: t('app.feat.inputs'),
    text: t('app.feat.inputsText'),
    href: '#form',
  },
  {
    icon: 'oi oi-table',
    title: t('app.feat.dataEdit'),
    text: t('app.feat.dataEditText'),
    href: '#data-edit',
  },
  {
    icon: 'oi oi-code',
    title: t('app.feat.extend'),
    text: t('app.feat.extendText'),
    href: '#extend',
  },
  {
    icon: 'oi oi-palette',
    title: t('app.feat.i18n'),
    text: t('app.feat.i18nText'),
    href: '#',
  },
])

// ---- #form
const data = ref({
  name: '  Ada  ', // the trim plugin cleans it
  email: '',
  newsletter: true,
  role: 'dev',
  skills: [
    { skill: 'Vue' },
  ],
  clicks: 0,
})
const submitted = ref(false)

const schema = computed(() => [
  {
    $formkit: 'formInputText',
    name: 'name',
    label: t('app.form.name'),
    validation: 'required',
  },
  {
    $formkit: 'formInputText',
    name: 'email',
    label: t('app.form.email'),
    validation: 'required|email',
  },
  {
    $formkit: 'formCheckbox',
    name: 'newsletter',
    label: t('app.form.newsletter'),
  },
  {
    $formkit: 'formSelect',
    name: 'role',
    label: t('app.form.role'),
    optionLabel: 'label',
    optionValue: 'value',
    options: [
      {
        label: t('app.form.dev'),
        value: 'dev',
      },
      {
        label: t('app.form.ops'),
        value: 'ops',
      },
    ],
  },
  {
    $formkit: 'counter',
    name: 'clicks',
    label: t('app.form.clicks'),
  },
  {
    $formkit: 'formRepeater',
    name: 'skills',
    label: t('app.form.skills'),
    newItem: { skill: '' },
    insertButtonLabel: t('app.form.addSkill'),
    children: [
      {
        $formkit: 'formInputText',
        name: 'skill',
        label: t('app.form.skill'),
      },
    ],
  },
])

const previewData = computed(() => ({
  name: data.value.name,
  email: data.value.email,
  newsletter: data.value.newsletter,
  role: t(`app.form.${data.value.role}`),
  clicks: data.value.clicks,
  skills: (data.value.skills ?? []).map(item => item.skill),
}))
const previewSchema = computed(() => [
  {
    $formkit: 'formOutputText',
    name: 'name',
    label: t('app.form.name'),
  },
  {
    $formkit: 'formOutputText',
    name: 'email',
    label: t('app.form.email'),
  },
  {
    $formkit: 'formOutputBoolean',
    name: 'newsletter',
    label: t('app.form.newsletter'),
  },
  {
    $formkit: 'formOutputText',
    name: 'role',
    label: t('app.form.role'),
  },
  {
    $formkit: 'formOutputNumber',
    name: 'clicks',
    label: t('app.form.clicks'),
  },
  {
    $formkit: 'formOutputList',
    name: 'skills',
    label: t('app.form.skills'),
  },
])

// ---- #data-edit
const profile = ref({
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  role: 'dev',
  budget: 5000,
  active: true,
  rating: 4,
  notes: '',
})
const saved = ref<Record<string, any> | null>(null)
const profileSchema = computed(() => [
  addElement('h3', [
    t('app.edit.personal'),
  ]),
  {
    $formkit: 'formInputText',
    name: 'firstName',
    label: t('app.edit.firstName'),
    validation: 'required',
  },
  {
    $formkit: 'formInputText',
    name: 'lastName',
    label: t('app.edit.lastName'),
    validation: 'required',
  },
  {
    $formkit: 'formInputText',
    name: 'email',
    label: t('app.edit.email'),
    validation: 'required|email',
  },
  addElement('h3', [
    t('app.edit.work'),
  ]),
  {
    $formkit: 'formSelect',
    name: 'role',
    label: t('app.edit.role'),
    optionLabel: 'label',
    optionValue: 'value',
    options: [
      {
        label: t('app.form.dev'),
        value: 'dev',
      },
      {
        label: t('app.form.ops'),
        value: 'ops',
      },
    ],
  },
  {
    $formkit: 'formInputNumber',
    name: 'budget',
    label: t('app.edit.budget'),
  },
  {
    $formkit: 'formToggleSwitch',
    name: 'active',
    label: t('app.edit.active'),
  },
  {
    $formkit: 'formRating',
    name: 'rating',
    label: t('app.edit.rating'),
  },
  {
    $formkit: 'formTextarea',
    name: 'notes',
    label: t('app.edit.notes'),
    rows: 4,
    outerClass: 'span-all',
  },
])

// ---- #outputs: fixed data, identical on the server and in the browser
const outputData = {
  name: 'Ada Lovelace',
  price: 1234.5,
  completion: 0.875,
  since: '2026-01-15',
  active: true,
  tags: ['Vue', 'Nuxt', 'FormKit'],
  website: 'https://sfxcode.github.io/formkit-openvue/',
}
const outputSchema = computed(() => [
  {
    $formkit: 'formOutputText',
    name: 'name',
    label: t('app.outputs.name'),
    iconPrefix: 'oi oi-pencil',
  },
  {
    $formkit: 'formOutputNumber',
    name: 'price',
    label: t('app.outputs.price'),
    format: 'currency',
  },
  {
    $formkit: 'formOutputNumber',
    name: 'completion',
    label: t('app.outputs.completion'),
    format: 'percent',
  },
  {
    $formkit: 'formOutputDate',
    name: 'since',
    label: t('app.outputs.since'),
    iconPrefix: 'oi oi-list',
  },
  {
    $formkit: 'formOutputBoolean',
    name: 'active',
    label: t('app.outputs.active'),
  },
  {
    $formkit: 'formOutputList',
    name: 'tags',
    label: t('app.outputs.tags'),
  },
  {
    $formkit: 'formOutputLink',
    name: 'website',
    label: t('app.outputs.website'),
    iconPrefix: 'oi oi-github',
  },
])

// ---- #extend
const demoClicks = ref(0)
const demoText = ref('')
</script>

<template>
  <!-- 1. hero -->
  <section class="hero">
    <div class="hero-text">
      <h1>{{ t('app.hero.title') }}</h1>
      <p class="lead">
        {{ t('app.hero.lead') }}
      </p>
      <div class="tags">
        <Tag v-for="tag in heroTags" :key="tag" :value="tag" severity="secondary" />
      </div>
      <div class="actions">
        <Button
          as="a"
          href="https://sfxcode.github.io/formkit-openvue/"
          target="_blank"
          rel="noopener noreferrer"
          icon="oi oi-eye"
          :label="t('app.hero.docs')"
        />
        <Button
          as="a"
          href="https://github.com/sfxcode/formkit-openvue"
          target="_blank"
          rel="noopener noreferrer"
          icon="oi oi-github"
          severity="secondary"
          :label="t('app.hero.github')"
        />
        <NuxtLink v-slot="{ href, navigate }" to="/formkit" custom>
          <Button as="a" :href="href" variant="outlined" icon="oi oi-pencil" :label="t('app.hero.sample')" @click="navigate" />
        </NuxtLink>
      </div>
    </div>
    <div class="hero-code">
      <pre class="code">{{ install }}</pre>
      <pre class="code">{{ modulesLine }}</pre>
      <p class="muted">
        {{ t('app.hero.noConfig') }}
      </p>
    </div>
  </section>

  <!-- 2. features -->
  <section class="features">
    <a v-for="feature in features" :key="feature.title" class="feature" :href="feature.href">
      <span :class="feature.icon" aria-hidden="true" />
      <strong>{{ feature.title }}</strong>
      <span class="muted">{{ feature.text }}</span>
    </a>
  </section>

  <!-- 3. form -->
  <section id="form" class="section">
    <header class="section-head">
      <h2>{{ t('app.form.title') }}</h2>
      <p class="muted">
        {{ t('app.form.lead') }}
      </p>
    </header>
    <div class="form-grid">
      <Card>
        <template #content>
          <FormKit v-model="data" type="form" :actions="false" @submit="submitted = true">
            <FormKitSchema :schema="schema" :data="data" />
            <div class="form-actions">
              <Button type="submit" icon="oi oi-check" :label="t('app.submit')" />
            </div>
          </FormKit>
          <p class="muted hint">
            {{ t('app.form.hint') }}
          </p>
          <Message v-if="submitted" severity="success" :closable="false">
            {{ t('app.form.success') }}
          </Message>
        </template>
      </Card>
      <Card class="preview">
        <template #title>
          {{ t('app.form.preview') }}
        </template>
        <template #content>
          <ClientOnly>
            <FormKitDataView :data="previewData" :schema="previewSchema" />
            <Fieldset :legend="t('app.form.json')" toggleable collapsed>
              <pre class="code">{{ JSON.stringify(data, null, 2) }}</pre>
            </Fieldset>
          </ClientOnly>
        </template>
      </Card>
    </div>
  </section>

  <!-- 4. data edit -->
  <section id="data-edit" class="section">
    <header class="section-head">
      <h2>{{ t('app.edit.title') }}</h2>
      <p class="muted">
        {{ t('app.edit.lead') }}
      </p>
    </header>
    <Card>
      <template #content>
        <FormKitDataEdit
          :data="profile"
          :schema="profileSchema"
          :columns="2"
          show-reset
          show-dirty-badge
          :submit-label="t('app.save')"
          :reset-label="t('app.reset')"
          :dirty-label="t('app.dirty')"
          submit-icon="oi oi-check"
          @data-saved="saved = $event"
        />
        <Message v-if="saved" severity="success" :closable="false" class="saved">
          <div>
            <strong>{{ t('app.edit.saved') }}</strong>
            <pre class="code">{{ JSON.stringify(saved, null, 2) }}</pre>
          </div>
        </Message>
        <p class="muted hint">
          {{ t('app.edit.note') }}
        </p>
      </template>
    </Card>
  </section>

  <!-- 5. outputs -->
  <section id="outputs" class="section">
    <header class="section-head">
      <h2>{{ t('app.outputs.title') }}</h2>
      <p class="muted">
        {{ t('app.outputs.caption') }}
      </p>
    </header>
    <Card>
      <template #content>
        <FormKitDataView :data="outputData" :schema="outputSchema" :columns="3" />
      </template>
    </Card>
  </section>

  <!-- 6. extend -->
  <section id="extend" class="section">
    <header class="section-head">
      <h2>{{ t('app.extend.title') }}</h2>
      <p class="muted">
        {{ t('app.extend.lead') }}
      </p>
    </header>
    <div class="two">
      <Card>
        <template #title>
          {{ t('app.extend.inputTitle') }}
        </template>
        <template #content>
          <div class="stack">
            <p class="muted">
              {{ t('app.extend.inputText') }}
            </p>
            <pre class="code">{{ inputsOption }}</pre>
            <pre class="code">{{ counterExcerpt }}</pre>
            <FormKit v-model="demoClicks" type="counter" :label="t('app.extend.counter')" />
          </div>
        </template>
      </Card>
      <Card>
        <template #title>
          {{ t('app.extend.pluginTitle') }}
        </template>
        <template #content>
          <div class="stack">
            <p class="muted">
              {{ t('app.extend.pluginText') }}
            </p>
            <pre class="code">{{ pluginsOption }}</pre>
            <pre class="code">{{ pluginExcerpt }}</pre>
            <FormKit v-model="demoText" type="formInputText" :label="t('app.extend.demo')" />
            <FormKit type="formOutputText" :label="t('app.extend.trimmed')" :value="`&quot;${demoText}&quot;`" />
            <p class="muted">
              {{ t('app.extend.pluginNote') }}
            </p>
          </div>
        </template>
      </Card>
    </div>
  </section>

  <!-- 7. setup -->
  <section id="setup" class="section">
    <header class="section-head">
      <h2>{{ t('app.setup.title') }}</h2>
    </header>
    <div class="two">
      <Card>
        <template #content>
          <p>{{ t('app.setup.lead') }}</p>
          <ul class="checks">
            <li v-for="key in ['i1', 'i2', 'i3', 'i4', 'i5']" :key="key">
              <span class="oi oi-check" aria-hidden="true" />
              {{ t(`app.setup.${key}`) }}
            </li>
          </ul>
        </template>
      </Card>
      <Card>
        <template #title>
          {{ t('app.setup.options') }}
        </template>
        <template #content>
          <pre class="code">{{ optionsCode }}</pre>
        </template>
      </Card>
    </div>
  </section>
</template>

<style scoped>
.hero { display: grid; gap: 2rem; align-items: center; }
.hero h1 { font-size: clamp(2rem, 4vw, 2.75rem); margin-bottom: 1rem; }
.lead { font-size: 1.125rem; color: var(--p-text-muted-color); max-width: 40rem; }
.tags, .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.25rem; }
.actions { gap: 0.75rem; }
.hero-code { display: flex; flex-direction: column; gap: 0.5rem; min-width: 0; }
@media (min-width: 1024px) {
  .hero { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
}

.features { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1rem; }
.feature {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem;
  text-decoration: none;
  color: var(--p-text-color) !important;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: var(--p-content-border-radius);
}
.feature:hover { background: var(--p-content-hover-background); border-color: var(--p-primary-color); }
.feature > span:first-child { color: var(--p-primary-color); font-size: 1.25rem; }

.section { display: flex; flex-direction: column; gap: 1rem; }
.section-head { display: flex; flex-direction: column; gap: 0.25rem; }
.form-grid, .two { display: grid; gap: 1.5rem; grid-template-columns: minmax(0, 1fr); align-items: start; }
@media (min-width: 1024px) {
  .form-grid { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
  .two { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .preview { position: sticky; top: calc(var(--header-height) + 1rem); }
}
.hint { margin-top: 1rem; }
.saved { margin-top: 1rem; }
.stack { display: flex; flex-direction: column; gap: 0.75rem; }
.checks { list-style: none; padding: 0; margin: 0.75rem 0 0; display: flex; flex-direction: column; gap: 0.5rem; }
.checks .oi { color: var(--p-primary-color); margin-right: 0.5rem; }
</style>
