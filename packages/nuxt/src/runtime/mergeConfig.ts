type Config = Record<string, any>

const isPlainObject = (value: unknown): value is Config => !!value && typeof value === 'object' && !Array.isArray(value)

/**
 * Lay the consumer's FormKit config over the module's: `inputs`, `rules`, `messages`, `locales`, `config` and
 * `icons` are merged (the consumer's entries win), `plugins` are appended, every other option is the consumer's.
 */
export function mergeFormKitConfig(ours: Config = {}, theirs: Config = {}): Config {
  const merged: Config = { ...ours }
  // options only the library config takes: in a user's `formkit.config` they are silently ignored
  // eslint-disable-next-line node/prefer-global/process -- replaced statically by the bundler; no import in browser code
  if (process.env.NODE_ENV !== 'production') {
    for (const key of ['autoAnimate', 'diagnostics']) {
      if (theirs && key in theirs)
        console.warn(`[formkit-openvue] "${key}" in your formkit.config is ignored: set it in the \`formkitOpenVue\` module options. Do not wrap createOpenVueFormKitConfig() in formkit.config, the module does it.`)
    }
  }
  for (const [key, value] of Object.entries(theirs ?? {})) {
    if (value === undefined || key === '__proto__')
      continue
    if (key === 'plugins') {
      // by identity: a config that wraps `createOpenVueFormKitConfig()` repeats ours
      merged.plugins = [
        ...new Set([
          ...(ours.plugins ?? []),
          ...(Array.isArray(value)
            ? value
            : []),
        ]),
      ]
    }
    else if (key === 'locales' || key === 'messages') {
      // one level deeper: per locale, and per section (`validation`, `ui`) inside it
      const next: Config = {
        ...(ours[key] ?? {}),
      }
      for (const [name, entry] of Object.entries(isPlainObject(value)
        ? value
        : {})) {
        // undefined / null entries must not wipe a built-in or module-added locale
        if (!isPlainObject(entry) || name === '__proto__')
          continue
        next[name] = isPlainObject(next[name])
          ? Object.fromEntries([
              ...new Set([
                ...Object.keys(next[name]),
                ...Object.keys(entry),
              ]),
            ].map(section => [
              section,
              isPlainObject(next[name][section]) && isPlainObject(entry[section])
                ? {
                    ...next[name][section],
                    ...entry[section],
                  }
                : (section in entry
                    ? entry[section]
                    : next[name][section]),
            ]))
          : entry
      }
      merged[key] = next
    }
    else if (['inputs', 'rules', 'config', 'icons'].includes(key) && isPlainObject(value) && isPlainObject(ours[key])) {
      merged[key] = {
        ...ours[key],
        ...value,
      }
    }
    else {
      merged[key] = value
    }
  }
  return merged
}
