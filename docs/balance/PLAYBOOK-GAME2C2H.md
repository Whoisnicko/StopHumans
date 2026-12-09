# GAME.2C.2H — Playbook
Production (G) https://stophumans.pages.dev/?v=game2c2g
Repository https://github.com/Whoisnicko/StopHumans/tree/preview-game2c-heavy-blade
Expected preview https://preview-game2c-heavy-blade.stophumans.pages.dev/ (unverified)
Home > Momentum Lab > Heavy Blade Impact Tuner. Defaults 45 ms / 2 px / 8 px / 90 ms, three-hit cadence ON. Start wave 3, deploy, lock a light enemy with right click. Compare three consecutive effective strikes, armor and boss. Adjust sliders; switch Experimental impacts OFF for G baseline; reset defaults. If using GitHub archive, extract inner ZIP and run py -m http.server 8000. Keep campaign unchanged. Cloudflare and Drive transfer not independently verified.

## Verification status
CI initial run https://github.com/Whoisnicko/StopHumans/actions/runs/48355382692 passed syntax and 119,606 existing mathematical checks but browser test found the fixed Sandbox drawer intercepting Reset defaults. Corrected by moving the impact tuner inside the existing scrollable drawer (commit e531f782e076a79b156bcef1d9347052e169fa11). Retest: https://github.com/Whoisnicko/StopHumans/actions/runs/48355738096 . Full browser acceptance requires this retest to succeed. To open the tuner, open Momentum Lab and the Tools drawer. Production remains G.
