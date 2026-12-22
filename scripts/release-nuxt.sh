#!/usr/bin/env bash
# Releases the Nuxt module (packages/nuxt): changelog, version bump, commit, tag `nuxt-vX.Y.Z`, publish.
# The version follows the conventional commits since the last `nuxt-v*` tag; pass `-r <version>` to force one,
# e.g. `pnpm release:nuxt -r 0.1.0` for the first release. Pushing is left to the caller.
set -euo pipefail
cd "$(dirname "$0")/../packages/nuxt"

from=$(git describe --tags --match 'nuxt-v*' --abbrev=0 2>/dev/null || git log --diff-filter=A --format=%H -- packages/nuxt/package.json | tail -1)^

(cd ../.. && npx eslint packages/nuxt)
pnpm test
pnpm build
# changelogen cannot filter by path: the changelog lists every commit since the last module release
npx changelogen --release --from "$from" "$@"
pnpm publish --access public --no-git-checks
