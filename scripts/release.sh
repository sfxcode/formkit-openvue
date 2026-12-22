#!/usr/bin/env bash
# Releases the library and the Nuxt module (packages/nuxt) with the same version.
# changelogen bumps the root package.json and writes the changelog, the module follows, one commit and one `vX.Y.Z` tag
# cover both, then both packages are published (the module needs the library version, `workspace:*` becomes it).
# Bump: `--minor` by default, pass `--patch`, `--major` or `-r <version>` to change it. Pushing is left to the caller.
set -euo pipefail
cd "$(dirname "$0")/.."

bump=("$@")
[ ${#bump[@]} -eq 0 ] && bump=(--minor)

npx eslint .
pnpm exec vitest run
pnpm --filter @sfxcode/nuxt-openvue-formkit test
pnpm build
pnpm nuxt:build

npx changelogen "${bump[@]}" --release --no-commit --no-tag
version=$(node -p "require('./package.json').version")
(cd packages/nuxt && npm pkg set version="$version")

git add CHANGELOG.md package.json packages/nuxt/package.json
git commit -m "chore(release): v$version"
git tag -am "v$version" "v$version"

npm publish --access public
pnpm --filter @sfxcode/nuxt-openvue-formkit publish --access public --no-git-checks
