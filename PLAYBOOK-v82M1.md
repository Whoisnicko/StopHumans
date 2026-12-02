# V7.82M.1 — Production HUD loading hotfix

Approved base: d822ece664fb771cc28468878342f98c6a5ee344 (V7.82M, user playtest 10/10).

Incident: production screenshot shows full-width logo, unstyled upper plaques, undersized battlefield and deck. GitHub main and preview were identical; live Cloudflare URL unavailable from this environment. Missing or stale critical CSS is a hypothesis consistent with the screenshot, not a confirmed network diagnosis.

Fix: embed the six existing expanded-HUD style sheets in index.html in their original cascade order; retain the source CSS files. Refresh local CSS/JS request URLs with release=782m1 and critical upper artwork URLs. Add console warning for failed HUD artwork loads. No gameplay, save schema, artwork bytes, responsive rules or approved layout values changed. No forced branch updates.

Production: https://stophumans.pages.dev/?v=782m1
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782m1
Diagnostic: https://stophumans.pages.dev/?v=782m1&huddebug=1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/main

QA: verify main/preview commit equality; confirm inline CSS includes expanded grid and all six layers, source order unchanged, local script/styles refreshed, JS syntax. Live check: load production with Ctrl+F5, verify version M.1, logo contained, all three decorated plaques, battlefield width, card size and responsive behavior; test existing saves and all regions. Cloudflare deployment and live browser rendering not verified here.

If the incident persists, collect the display diagnostic and DevTools Network/Console errors before changing more layout rules. Stable approved commit remains available; previous production backup is preserved.
