import { describe, expect, it } from 'vitest'
import { isEqual } from '../../src/utils/isEqual'

describe('isEqual', () => {
  it('compares nested objects, arrays and dates by content', () => {
    expect(isEqual({
      a: [
        { b: 1 },
      ],
      d: new Date(5),
    }, {
      a: [
        { b: 1 },
      ],
      d: new Date(5),
    })).toBe(true)
    expect(isEqual({
      a: [
        { b: 1 },
      ],
    }, {
      a: [
        { b: 2 },
      ],
    })).toBe(false)
    expect(isEqual([1, 2], [1, 2, 3])).toBe(false)
    expect(isEqual(new Date(1), new Date(2))).toBe(false)
  })

  it('treats an undefined key like a missing key', () => {
    expect(isEqual({ a: 1, b: undefined }, { a: 1 })).toBe(true)
    expect(isEqual({ a: 1 }, { a: 1, b: undefined })).toBe(true)
    expect(isEqual({ a: 1, b: '' }, { a: 1 })).toBe(false)
  })
})
