import { describe, expect, it, vi } from 'vitest'
import { fileRuleMessages, fileRules, parseFileSize } from '../../src/utils'

function file(size: number) {
  return new File([
    new Uint8Array(size),
  ], 'a.bin')
}
const node = (value: unknown) => ({ value }) as any

describe('fileRules', () => {
  it('parses sizes', () => {
    expect(parseFileSize('5MB')).toBe(5 * 1024 ** 2)
    expect(parseFileSize('512 kb')).toBe(512 * 1024)
    expect(parseFileSize('1TB')).toBeNaN()
  })

  it('maxFileSize passes and fails', () => {
    expect(fileRules.maxFileSize(node([
      file(100),
    ]), '1kb')).toBe(true)
    expect(fileRules.maxFileSize(node([
      file(2000),
    ]), '1kb')).toBe(false)
    expect(fileRules.maxFileSize(node([]), '1kb')).toBe(true)
  })

  it('minFileSize passes and fails', () => {
    expect(fileRules.minFileSize(node(file(2000)), '1kb')).toBe(true)
    expect(fileRules.minFileSize(node([
      file(10),
    ]), '1kb')).toBe(false)
  })

  it('maxFiles passes and fails', () => {
    expect(fileRules.maxFiles(node([
      file(1),
      file(1),
    ]), '2')).toBe(true)
    expect(fileRules.maxFiles(node([
      file(1),
      file(1),
    ]), '1')).toBe(false)
  })

  it('fails closed on invalid limits', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(fileRules.maxFileSize(node([
      file(1),
    ]), '5M')).toBe(false)
    expect(fileRules.minFileSize(node([
      file(1),
    ]))).toBe(false)
    expect(fileRules.maxFiles(node([
      file(1),
    ]), '1.5')).toBe(false)
    expect(fileRules.maxFiles(node([
      file(1),
    ]), '1', '2')).toBe(false)
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('has messages for en and de', () => {
    const msg = fileRuleMessages.en.validation.maxFileSize({
      args: ['5MB'],
    })
    expect(msg).toContain('5 MB')
    expect(fileRuleMessages.de.validation.maxFiles({
      args: ['3'],
    })).toContain('3')
  })
})
