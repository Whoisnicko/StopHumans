# STOP HUMANS! — VIS.1 Playbook
GitHub: https://github.com/Whoisnicko/StopHumans/tree/dev/visuals
Lab source: https://github.com/Whoisnicko/StopHumans/blob/dev/visuals/visual-lab.html
Production reference ONLY: https://stophumans.pages.dev/?v=8d1
Existing shared preview reference ONLY: https://preview-infernal-engine.stophumans.pages.dev/?v=8d1
Dedicated visual branch preview: https://dev-visuals.stophumans.pages.dev/visual-lab.html
Immutable deployment reference: https://39cad204.stophumans.pages.dev/visual-lab.html
Cloudflare check run 144037507426: success for c9086f1e21ef2d04af8f48a022e1ef984bad353a. Browser rendering not independently verified. Use the branch alias for future revisions; do not deploy to main or overwrite shared preview. GitHub also reports a second preview for project girosalvaje; its configuration was not changed.
## Local (optional; normally use Cloudflare)
If Windows does not recognize py, try python -m http.server 8000.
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

## VIS.1B — Zoom & layout
- Default: vertical A/B, subject size 110 px, synchronized 2× camera. Horizontal comparison remains selectable; camera 1× and size 46 px restore reference scale.
- Real canvas transform, not CSS enlargement alone. PNG export reflects camera and layout. Higher zoom may crop effects; use 1× to inspect full scene.
- Visual Lab only. No changes to gameplay, assets, engine or production branch. Browser acceptance pending.
