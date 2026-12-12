# WORLD.CODEX.2C.1 — Final Visual Acceptance
Date: 2026-12-11 ART
Status: technical and deployment gates PASS; static artistic review performed; continuous motion visual acceptance pending (no video in evidence). Lab only; no production promotion.

## Source and scope
Previous handoff: WORLD.CODEX.2C.md; playbook: WORLD.CODEX.2C-PLAYBOOK.md. Candidate tested bc8decb98ad6e4fdbaf14ff8685e4178940c6fce. Pre-report menu-lab head 3230df890d36bb7034f1d0638b45567cd233bfbe, 2 ahead/0 behind candidate, only previous documentation changed. main observed 2655fae2198b7a2a7b0e919b95c65ab57ce31c58; menu-lab 62 ahead/80 behind main before this report. No merge, no production changes, no runtime or asset changes. Existing 2B approval preserved. No integration of parallel work.

## QA evidence
- Codex run 48916512807 job 150444740457: pinned source 47 fragments, 105 entries, 8 chapters, 1366x768/1920x1080/3440x1440/390x844 PASS; MOTION PASS (rapid navigation, detail/tier, filter, bounded lifetime, reduced motion, hidden cleanup, unchanged art). Exact preview verified at 02:04:51 UTC.
- Independent Cloudflare gate 48916512989 job 150444740436: VERIFIED_PREVIEW at 02:04:44 UTC.
- Viewport 48916512753 and Ice Regent 48916512891: successful.
- Summoner 48916512967 attempt 1 job 150444741368: 5 viewport checks PASS, exact file gate failed after 15 attempts (menu-lab.html pending until 02:03:43 UTC). Timing suggests deploy propagation, not conclusively proven root cause. Re-ran failed jobs without modifying code. Attempt 2 job 150447067250: 1366x768/1920x1080/2560x1440/3440x1440/390x844 PASS; VERIFIED_SUMMONER at 02:08:15 UTC. All five workflow gates now pass.
- Downloaded evidence artifact 16591431532: 46 PNG captures, no video. Visually reviewed 11 desktop 1366x768, 11 mobile 390x844 and motion-1366-spells.png. Distinct chapter palettes, consistent artwork and unobtrusive motes. Mobile navigation/filter stack consumes substantial vertical space; nonblocking improvement candidate. No subjective animation smoothness or FPS claim. Desktop/mobile screenshot review is not continuous playback acceptance.

## Next
WORLD.CODEX.2C.1 motion evidence: record actual browser playback of cover/chapter/detail/tier/back and reduced motion, inspect video and frame timing; no asset regeneration or main merge. Optional mobile density improvement requires separate decision. Recheck branches before any integration; no mandatory manual user testing.

## Playbook
Lab: https://menu-lab.stophumans.pages.dev/menu-lab?v=codex2c
Repository: https://github.com/Whoisnicko/StopHumans/tree/menu-lab
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48916512807
Summoner rerun: https://github.com/Whoisnicko/StopHumans/actions/runs/48916512967
Evidence: https://github.com/Whoisnicko/StopHumans/actions/runs/48916512807/artifacts/16591431532
Main Menu > Infernal Codex > chapter > record > tier > Back. Confirm motes expire in 4.5s, no layout interference, artwork unchanged.
