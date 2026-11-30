# V7.75E.1 playbook
Preview: https://preview-guardians-v72.stophumans.pages.dev/?v=775e1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-guardians-v72
Production: https://stophumans.pages.dev/
Start NEW campaign; baseline Ember balance in Sanctum. Clear wave 1 (+1), reload (no duplication), lose after several waves (retain rewards), beat regional boss wave 5 (+5 plus first conquest if eligible), verify challenge/difficulty bonuses, repeat region (no first bonus). Export/import same backup twice; balance unchanged. Sandbox: clear waves, exit, no reward. Legacy campaign remains playable with no retroactive credit. Run node tests/test_ember_economy_v75e1.cjs. No main merge.
Wave-flow addendum: 12 additional assertions execute the shipped endWave and persist functions with a simulated storage/UI harness, including first wave, reward journey, 5-wave win, repeat conquest, write failure/retry, and Sandbox exclusion. Total 52 automated checks.