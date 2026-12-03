#!/usr/bin/env bash
set -euo pipefail

version=$(jq -er '.version | strings | select(test("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$"))' app.config.json)
tag="v$version"
title="Offline Web Packager $tag"
sha=${GITHUB_SHA:?Missing build commit}
assets=(release-assets/index.html release-assets/index.self-extract.html)

for asset in "${assets[@]}"; do
  if [[ ! -s "$asset" ]]; then
    printf 'Release asset is missing or empty: %s\n' "$asset" >&2
    exit 1
  fi
done

if [[ $(jq -er '.app.version' release-assets/dependency-manifest.json) != "$version" ]]; then
  printf 'Build version does not match app.config.json.\n' >&2
  exit 1
fi

# A main push without a version change does not overwrite a published release.
release_status=$(gh release view "$tag" --json isDraft --jq .isDraft 2>/dev/null) || release_status=missing
if [[ "$release_status" == false ]]; then
  printf '%s is already published.\n' "$tag"
  exit 0
fi

notes=$(mktemp)
trap 'rm -f "$notes"' EXIT
awk -v heading="## [$version]" '
  /^## / {
    if (found) exit
    found = $0 == heading || index($0, heading " - ") == 1
    next
  }
  found { print }
' CHANGELOG.md > "$notes"
if ! grep -q '[^[:space:]]' "$notes"; then
  printf 'No release notes found for %s.\n' "$tag" >&2
  exit 1
fi

refs=$(git ls-remote --tags origin "refs/tags/$tag" "refs/tags/$tag^{}")
target=$(awk '$2 ~ /\^\{\}$/ { peeled = $1; next } NF { tag = $1 } END { print peeled ? peeled : tag }' <<< "$refs")
if [[ -z "$target" ]]; then
  gh api --method POST "repos/$GH_REPO/git/refs" --raw-field "ref=refs/tags/$tag" --raw-field "sha=$sha" --silent
elif [[ "$target" != "$sha" ]]; then
  printf 'Tag %s points to %s, expected %s.\n' "$tag" "$target" "$sha" >&2
  exit 1
fi

if [[ "$release_status" == true ]]; then
  gh release upload "$tag" "${assets[@]}" --clobber
else
  gh release create "$tag" "${assets[@]}" --verify-tag --draft --title "$title" --notes-file "$notes"
fi
gh release edit "$tag" --draft=false
