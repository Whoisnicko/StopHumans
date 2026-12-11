# Stop Humans! — Production integration protocol

User instruction, 2026-12-11: production publication is triggered by GitHub main. Before every production push, fetch, compare and merge; never overwrite concurrent work.

1. Fetch current main and the feature branch; record both HEAD SHAs and common ancestor.
2. Compare both directions and inspect changed paths and diffs, including renamed/deleted files and semantic conflicts.
3. Integrate latest main into a dedicated integration/feature branch using a normal merge, resolving conflicts intentionally. Never replace main with a stale tree, force-push, or discard unrelated changes.
4. Run regression and feature tests on the merged candidate; review the exact diff relative to latest main. Check rejected and experimental assets are excluded from production unless expressly approved.
5. Re-fetch main immediately before the production merge; if changed, repeat compare/merge/tests. Prefer a pull request with required checks; use the expected HEAD/lease for ref changes.
6. Only merge to main when the user explicitly approves production. Verify GitHub CI and the resulting commit/deployment. Do not require direct Cloudflare credentials for a GitHub-triggered release; distinguish verified deployment from a successful push.

Current audit: main f30ada4713918496ee69bb875669bd76b02f0a84; experimental bdca4a9ab181cd8756b36260b388471a95c84832; common ancestor 4f55ca371a3dbf7b998f26493b0099ec8feaeaa2. Main 26 commits ahead, experimental 9 commits ahead. Compare returned 18 main-side and 31 experimental-side changed paths, no exact path overlap. This does not prove semantic compatibility. R7 not implemented yet; explicit experimental-only scope remains. No production merge performed.
