# Stop Humans! V7.83B.3 — Frost Scale & Edge Anchoring
Base: V7.83B.2 (c16de577e476f2370d6550c043d47ef91caea368).

The user's screenshot showed overly small frost ornaments; this revision changes the ornament geometry, not the size of the HUD. Four revised WebP assets retain the original dimensions (toolbar 1575×248, reserve 1057×242, invasion 877×190, logo 810×300). Crystal peaks are cropped independently from the existing frost art, enlarged and anchored to the actual frame rails and ends; safe regions fade near live information. Original icons, logo foreground, chains, crest and crimson fabric are retained. The new art activates after preloading, only for Warlord, with B.2 as fallback. No changes to gameplay, geometry, cards, lower deck or Soul Gacha in this top-HUD lot.

QA: six isolated Chromium configurations from 1366×768 to 3840×2160, including 1920×1080 at DPR 2, verified new artwork selected, no page overflow or overlaps between control rectangles, identical geometry to B.2 and restoration of original theme on class deactivation. The fixture uses actual top plates with simplified logo, map, slots and wave content; not full game. Art is a new composition of existing ornaments, not a new mockup. Full game rendering, text against real map, input and Cloudflare deployment need live validation. In small layouts, apparent ice size can vary as plates scale.

Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=783b3
Compare B.2: https://preview-infernal-engine.stophumans.pages.dev/?v=783b3&warlordtop=b2
Production unchanged: https://stophumans.pages.dev/?v=782p
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Compare the B.2 and B.3 links on both monitors. Check ice is visibly larger, follows actual metal edges, does not conceal text/icons/crest/chain or interfere with clicks.
- Drag reserve units, open enemy details, test toolbar buttons, verify battlefield height and continuity, switch to Summoner and confirm approved original theme. Confirm no regression to the lower HUD.
- Do not promote until user approves. Next lot: left column/Soul Gacha, then bottom panel, using the same local scale and border-anchoring principle.
