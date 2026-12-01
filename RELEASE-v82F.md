# Stop Humans! V7.82F — Isolated top HUD layout / browser fixture
Base: V7.82E (bc10320a6b521ae935c7ef74e270e7ffa458abb3). User reported no visible improvement.
- Replaced top geometry authority with a separate stylesheet and runtime module. Three physical tracks; artwork preserves native ratio; reserve copy/canvas and wave fields use measured content regions. Logo uses its own left-column width and aspect ratio, no nested scaling.
- Dark rail removes repeated terrain. Existing original controls, artwork, reserve pointer forwarding, combat logic, save data and bottom UI unchanged. ?hudtop=classic disables F; previous comparison flags remain available.
- Browser verification: Chromium with the exact new module and approved local WebP artwork, representative top-HUD DOM and base styles, at 1100×650, 1366×768, 1728×900, 1920×1080, 2560×1440, 3440×1440, 3840×2160. Checks: three plates non-overlapping, within field crown, above field; logo native ratio and within box; reserve content/slots non-overlapping; banner and details inside wave plaque. All seven passed in fixture. This is not a full game or live Cloudflare test.
- Direct Cloudflare preview could not be retrieved in this environment; connected browser context unavailable and commit status list empty. Cannot confirm whether prior E was actually served to user.
- Diagnostic now shows build, F module activation, actual DOM collision check and logo aspect/box check.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782f
Diagnostics: https://preview-infernal-engine.stophumans.pages.dev/?v=782f&huddebug=1
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
QA images and tested module: https://drive.google.com/drive/folders/1PMMMiPvtxj94sjXqnslmvFQIDM59VI23
