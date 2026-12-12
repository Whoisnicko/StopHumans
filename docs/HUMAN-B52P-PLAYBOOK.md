# B5.2P Playbook
GitHub: https://github.com/Whoisnicko/StopHumans/tree/human-army-animation
Experimental lab (verify exact preview before claiming live): https://human-army-animation.stophumans.pages.dev/pathfinder-master-poses.html
Existing intake: https://human-army-animation.stophumans.pages.dev/pathfinder-sprite-intake.html
Stable unchanged: https://stophumans.pages.dev/
Source art and 4-pose RGBA strip in assets/visual-lab/pathfinder-independent/. This is not a complete walk clip. Test step, playback, 1x/2x, dark/light, compare against static official. Run tests/pathfinder-master-poses-qa.py with Pillow and browser smoke workflow. Artistic HOLD, no production integration. Next B5.2P.1.


Final B5.2P QA: tested commit cb9e4c6b4c7b6791d14278c3f4457287eb3f1d03; CI 48918590349 success, actual log JSON result PASS (4 unique connected poses, valid crop, original/candidate/source blobs checked). Browser PASS: exact PNG loading, stepping, playback, zoom, no page errors. Cloudflare exact HTML + candidate PNG byte comparison logged VERIFIED_MASTER_POSES=https://human-army-animation.stophumans.pages.dev/pathfinder-master-poses.html. Eight parallel branch comparisons found no path overlap. Main 2655fae2198b7a2a7b0e919b95c65ab57ce31c58 rechecked unchanged. Drive contains both PNGs, project MD and playbook. Artistic HOLD: identity and elevation still not approved, no full gait or production integration. Next B5.2P.1 targeted artistic correction. B6 blocked.
