#!/usr/bin/env bash
# Exact-byte verification, tolerant of asynchronous Cloudflare deployment.
set -eu
deadline=$((SECONDS+300))
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
while [ "$SECONDS" -lt "$deadline" ]; do
  for base in https://menu-lab.stophumans.pages.dev https://dev-menu-lab.stophumans.pages.dev; do
    for route in menu-lab menu-lab.html; do
      if curl -fsSL --max-time 10 "$base/$route?v=${GITHUB_SHA:-local}" -o "$tmp" && cmp -s menu-lab.html "$tmp"; then
        ok=1
        for asset in "$@"; do
          if ! curl -fsSL --max-time 12 "$base/$asset?v=${GITHUB_SHA:-local}" -o "$tmp" || ! cmp -s "$asset" "$tmp"; then
            echo "Pending exact asset: $base/$asset"; ok=0; break
          fi
        done
        if [ "$ok" = 1 ]; then echo "VERIFIED_PREVIEW=$base/$route"; exit 0; fi
      fi
    done
  done
  echo "Waiting for matching branch preview: ${GITHUB_SHA:-local}"
  sleep 8
done
echo "::error::Cloudflare preview did not match this commit and all required assets"
exit 1
