# VIS.UI.1C.1 — Render freeze mitigation
User reported game freeze during first playtest. Screenshot suggests descent, exact browser exception unavailable. Added fail-closed adapter with original renderer fallback, one-time diagnostic, removed per-frame canvas filter, preserved descent pose/air for preview flag. No gameplay or production changes. 17 simulated drawing, descent, hit, death, fallback and canvas save/restore checks passed. Actual browser retest pending.
Preview: https://dev-winter-regent.stophumans.pages.dev/?fix=1c1
Legacy: https://dev-winter-regent.stophumans.pages.dev/?warlord=legacy
