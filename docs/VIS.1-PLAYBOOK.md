# STOP HUMANS! — VIS.1 Playbook
GitHub: https://github.com/Whoisnicko/StopHumans/tree/dev/visuals
Lab source: https://github.com/Whoisnicko/StopHumans/blob/dev/visuals/visual-lab.html
Production reference ONLY: https://stophumans.pages.dev/?v=8d1
Existing shared preview reference ONLY: https://preview-infernal-engine.stophumans.pages.dev/?v=8d1
Dedicated Visual Cloudflare URL: not verified or provisioned; do not deploy to main or overwrite shared preview.
## Local
git clone --branch dev/visuals --single-branch https://github.com/Whoisnicko/StopHumans.git
cd StopHumans
py -m http.server 8000
Open http://localhost:8000/visual-lab.html (Python installed). Or use the branch ZIP and run the server in extracted folder.
## Playtest
1. Wait for original assets; select each region and Guardian I/II/III, human, regional enemy and boss.
2. Compare A current vs B earlier atlas; no-VFX and placeholder. Select attack, step four frames, pause/resume, test hit and down.
3. Select each impact, projectile and boss effect; trigger and change quality. Off suppresses decorative effects; boss warning remains readable. Reduced respects OS setting.
4. Capture PNG and JSON. Inspect source labels, missing assets, console errors, FPS and CPU render A+B (not gameplay FPS). Repeat at desktop viewport sizes and narrow viewport.
5. No game saves or gameplay rules changed. Native game tests and actual browser validation pending; no production changes.
