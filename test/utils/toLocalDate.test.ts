import { describe, expect, it } from 'vitest'
import { toLocalDate } from '../../src/utils/toLocalDate'

describe('toLocalDate', () => {
  it('turns a date-only string into local midnight of that day', () => {
    const date = toLocalDate('2024-01-15') as Date
    expect([
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
    ]).toEqual([2024, 0, 15, 0])
  })

  it('drops the [zone] suffix of a zoned iso string', () => {
    const value = toLocalDate('2026-12-21T16:55:45+01:00[Europe/Berlin]') as string
    expect(value).toBe('2026-12-21T16:55:45+01:00')
    expect(Number.isNaN(new Date(value).getTime())).toBe(false)
  })

  it('passes other values through', () => {
    const date = new Date()
    expect(toLocalDate(date)).toBe(date)
    expect(toLocalDate(5)).toBe(5)
  })
})
