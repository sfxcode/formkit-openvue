import type { Config } from 'dompurify'
import DOMPurify from 'dompurify'

/** Tags rendered markdown (and editor html) may contain. */
export const ALLOWED_TAGS = [
  'p',
  'br',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'em',
  'b',
  'i',
  'u',
  's',
  'del',
  'ins',
  'mark',
  'sub',
  'sup',
  'kbd',
  'abbr',
  'code',
  'pre',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'span',
  'div',
  'details',
  'summary',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'input',
]

export const ALLOWED_ATTR = [
  'href',
  'src',
  'alt',
  'title',
  'target',
  'rel',
  'colspan',
  'rowspan',
  'start',
  'type',
  'checked',
  'disabled',
  'open',
]

/**
 * Strips scripts, event handlers, unsafe URLs and every tag outside a prose whitelist.
 * `style` and `class` are dropped too (a fake overlay could cover the page).
 *
 * DOMPurify needs a DOM. Without one (SSR) it would hand the input back unchanged, so this
 * fails closed and returns an empty string; the client sanitizes after hydration.
 */
export function sanitizeHtml(html: string, options?: Config): string {
  if (!html || !DOMPurify.isSupported)
    return ''
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    ...options,
  })
  // `<input>` only stays as a disabled checkbox (task lists); anything else is dropped.
  const template = document.createElement('template')
  template.innerHTML = String(clean)
  template.content.querySelectorAll('input').forEach((input) => {
    if (input.getAttribute('type')?.toLowerCase() !== 'checkbox') {
      input.remove()
      return
    }
    input.setAttribute('disabled', '')
  })
  template.content.querySelectorAll('a[target]').forEach((a) => {
    a.setAttribute('rel', 'noopener noreferrer')
  })
  return template.innerHTML
}
