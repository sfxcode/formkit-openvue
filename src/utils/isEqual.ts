/**
 * Deep equality for form values: arrays and plain objects are compared by content,
 * a `Date` by its time, a key that is `undefined` like a missing key, everything else (including class instances such as
 * `CalendarDate`) by `valueOf()` when it is a primitive and by reference otherwise.
 */
export function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b))
    return true
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object')
    return false
  if (a instanceof Date || b instanceof Date)
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime()
  if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, i) => isEqual(item, b[i]))
  const isPlain = (value: object): boolean => [Object.prototype, null].includes(Object.getPrototypeOf(value))
  if (isPlain(a) !== isPlain(b))
    return false
  if (!isPlain(a)) {
    if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b))
      return false
    return a.valueOf() !== a && Object.is(a.valueOf(), b.valueOf())
  }
  // a key with the value `undefined` is the same as a missing key: a field without data has one
  const keys = new Set([
    ...Object.keys(a),
    ...Object.keys(b),
  ])
  return [...keys].every(key => isEqual((a as any)[key], (b as any)[key]))
}
