const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

/**
 * Converts a value for display to a `Date`. A date-only string is a calendar day, so it
 * becomes local midnight (`new Date('2024-01-15')` is UTC midnight, the previous day west of UTC);
 * the `[zone]` suffix of a zoned ISO string, which `Date` rejects, is dropped.
 */
export function toLocalDate(value: unknown): Date | number | string | undefined {
  if (typeof value === 'string') {
    if (DATE_ONLY.test(value)) {
      const [y, m, d] = value.split('-').map(Number)
      return new Date(y!, m! - 1, d)
    }
    return value.replace(/\[[^\]]*\]$/, '')
  }
  return value as Date | number | undefined
}
