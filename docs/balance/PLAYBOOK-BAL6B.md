# Stop Humans — BAL.6B RC1 PLAYBOOK
Repository: https://github.com/Whoisnicko/StopHumans/tree/preview-bal6b
Verified runtime commit: b9017a8da933a8db691f8079e651f056901db648
Production: https://stophumans.pages.dev/ (unchanged).
Cloudflare candidate: https://preview-bal6b.stophumans.pages.dev/ (not verified; deployment blocked).
Browser smoke: https://github.com/Whoisnicko/StopHumans/actions/runs/47222767217
Cloudflare/ZIP: https://github.com/Whoisnicko/StopHumans/actions/runs/47223031124
Download game ZIP: https://github.com/Whoisnicko/StopHumans/actions/runs/47223031124/artifacts/15782402214
## Play locally
Sign into GitHub if required; download artifact, extract outer ZIP and inner StopHumans-BAL6B-RC1.zip; open PowerShell in folder containing index.html. Run py -m http.server 8000 and open http://localhost:8000/. Use fresh browser origin or export saves before importing existing profile. Do not overwrite production save. 
## Cloudflare
Dashboard Workers & Pages > stophumans > Settings > Builds & deployments > preview branch controls. Allow preview-bal6b (keep production branch unchanged) and deploy preview only; alternatively configure repository Actions secrets CLOUDFLARE_API_TOKEN (least-privilege Pages edit) and CLOUDFLARE_ACCOUNT_ID, rerun preview-only workflow. Never share credentials in chat. Verify HTML version BAL.6B RC1 and matching engine/balance-bal6b.js before reporting URL as playable.
## Playtest
New 5-wave Valley, both heroes; spins, hold, fusion/reserve cap, overflow, combat, boss survives breach, path choice and no duplicate reward after refresh, Hades 3 offers max 1 purchase per encounter, cards/scrolls available, save reload, old save on legacy rules, regional progression, sound/music, Winter Regent/fallback, responsive HUD. Rate fun, difficulty and clarity 1–10. Keep prod unchanged until BAL6C approval.
