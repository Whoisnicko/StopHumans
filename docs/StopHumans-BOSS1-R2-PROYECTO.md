# Stop Humans! — BOSS.1 R2
Feedback: Crusader vulnerable to Warlord kiting, weak, Enrage late, missing clearly visible channel, boss health should be global.
Changes:
- Persistent guardian target; Warlord excluded from passive targeting while any troops survive. Existing explicit Provoke/Challenge and leash respected; when no troops survive, deployed Warlord can be targeted.
- Shield Bash: 1.65 s channel, fixed marked target position and range, 1.65x attack before 20% boss attack buff, up to ~100 logical px displacement over .35s, prefer Wraith/Dragon/Necromancer/Banshee after hit.
- Damage threshold for interrupt 8% max HP during cast; root/control still interrupts. Global bar shows channel name, remaining time, progress.
- Enrage 45/35/25 simulation seconds for existing Sandbox Normal/Veteran/Nightmare respectively (baseline/easy, intermediate, hard). Warnings 15/5s; last charge unchanged. No global difficulty rename.
- +20% boss damage, shorter attack intervals and ability cooldown. No HP increase.
- HUD fixed horizontally centered near top of battlefield, no duplicate floating personal boss health/name. Does not cover central combat space.
- Actual sprite/art unchanged until BOSS.3. Other bosses and normal campaign unchanged.
- Tests include target priority, provoke, timer tiers, successful and interrupted bash. Browser playtest and actual Cloudflare preview still to verify.
