import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

/** The consumer's own FormKit config, if it exists (`formkit.config.<ext>` in the root dir). */
export function findUserFormKitConfig(rootDir: string, exists: (path: string) => boolean = existsSync): string | undefined {
  const base = resolve(rootDir, 'formkit.config')
  return [
    'mjs',
    'js',
    'cjs',
    'mts',
    'ts',
    'cts',
    'tsx',
    'jsx',
  ].map(ext => `${base}.${ext}`).find(path => exists(path))
}
