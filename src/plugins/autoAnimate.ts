import type { AutoAnimateOptions } from '@formkit/auto-animate'
import type { FormKitNode, FormKitSchemaDefinition } from '@formkit/core'
import autoAnimate from '@formkit/auto-animate'
import { isDOM } from '@formkit/core'
import { eachSection } from '@formkit/inputs'

/** Sections to animate, per input type. `global` applies to every input. */
export type AutoAnimateTargets = Record<string, string[]>

// `@formkit/addons`' own plugin calls `autoAnimate()` again on EVERY marked element each
// time a new input is created. AutoAnimate does not dedupe: each call adds another
// MutationObserver to the element and leaves the old one running, so after the first
// insert/clone in a repeater every change is animated twice (then three times, ...) and
// the animation turns fast and glitchy. This plugin marks the same sections but attaches
// each element once.
//
// The attribute value is the key of the element's options, and stays the same on the server and
// in the browser (a counter would differ between them and fail hydration).
const optionsByKey = new Map<string, Partial<AutoAnimateOptions>>()

// FormKit memoizes compiled schemas per input type, so the key baked into the first node's
// schema is reused by every later input of that type, and cannot belong to a single node.
// The key is derived from the options themselves: identical options share one entry,
// different options never clobber each other, and it is the same on server and browser.
function optionsKey(value: Partial<AutoAnimateOptions>): string {
  const text = JSON.stringify(value, (_k, v) => typeof v === 'function'
    ? v.toString()
    : v) ?? ''
  let hash = 5381
  for (let i = 0; i < text.length; i++)
    hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0
  return `aa-${hash.toString(36)}`
}

function setOptions(value: Partial<AutoAnimateOptions>): string {
  const key = optionsKey(value)
  optionsByKey.set(key, value)
  return key
}
const attached = new WeakSet<Element>()
const pendingIds = new Set<string>()
let observer: MutationObserver | null = null
let attachTimer: ReturnType<typeof setTimeout> | undefined

function attachNewTargets(): void {
  if (typeof document === 'undefined')
    return
  document.querySelectorAll<HTMLElement>('[data-auto-animate]').forEach((target) => {
    if (attached.has(target))
      return
    attached.add(target)
    autoAnimate(target, optionsByKey.get(target.getAttribute('data-auto-animate') ?? '') ?? {})
  })
}

function checkPendingIds(): void {
  if (typeof document === 'undefined')
    return
  pendingIds.forEach((id) => {
    if (!document.getElementById(id))
      return
    pendingIds.delete(id)
    // Let the freshly rendered children settle first, so they are not animated in.
    clearTimeout(attachTimer)
    attachTimer = setTimeout(attachNewTargets, 250)
  })
}

function observeUntilRendered(): void {
  if (observer || typeof document === 'undefined')
    return
  checkPendingIds()
  if (!pendingIds.size)
    return
  observer = new MutationObserver(() => {
    checkPendingIds()
    if (!pendingIds.size) {
      observer?.disconnect()
      observer = null
    }
  })
  observer.observe(document, { childList: true, subtree: true })
}

/**
 * Drop-in replacement for `createAutoAnimatePlugin` from `@formkit/addons` with the same
 * arguments, that does not stack animations on an element after inputs are added to it.
 */
export function createAutoAnimatePlugin(options: Partial<AutoAnimateOptions> = {}, targets: AutoAnimateTargets = {}) {
  return (node: FormKitNode): void => {
    node.on('created', () => {
      if (typeof node.props.definition?.schema !== 'function')
        return

      const typeTargets = targets[node.props.type] ?? []
      const originalSchema = node.props.definition.schema
      node.props.definition.schema = (extensions) => {
        const schema = originalSchema(extensions)
        const finalSchema = (Array.isArray(schema)
          ? schema[0]
          : schema) as FormKitSchemaDefinition
        let marked = false

        eachSection(finalSchema, (section) => {
          if (!isDOM(section))
            return

          let key: string | undefined
          const meta = section.meta
          if (meta?.autoAnimate) {
            const sectionOptions = typeof meta.autoAnimate === 'object'
              ? meta.autoAnimate as Partial<AutoAnimateOptions>
              : undefined
            key = setOptions(sectionOptions
              ? {
                  ...options,
                  ...sectionOptions,
                }
              : options)
          }
          else {
            const sectionName = meta?.section
            if (typeof sectionName === 'string' && (targets.global?.includes(sectionName) || typeTargets.includes(sectionName))) {
              key = setOptions(options)
            }
          }
          if (key === undefined)
            return

          section.attrs = { ...section.attrs, 'data-auto-animate': key }
          marked = true
        })

        if (marked && node.props.id && typeof window !== 'undefined') {
          pendingIds.add(node.props.id)
          observeUntilRendered()
        }
        return finalSchema
      }
    })
  }
}
