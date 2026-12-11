# WORLD.UI.2C R4.2 — button visual regression

User screenshot showed active Summoner covered by cyan generic button skin, stale tier glows and stat value overlap. Change: use aria-current for navigation instead of global aria-pressed styling; explicitly isolate overlay buttons from inherited game CSS, keep transparent hit targets including hover, use visible violet keyboard focus, show actual selected Mastery label, expand tier background to cover old art glow and align right-side value overlays. Original full image and gameplay remain unchanged. Added browser assertions on computed background, hover, selection and tier state; captures Mastery screenshot. No production changes.

Preview: https://menu-lab.stophumans.pages.dev/menu-lab?v=world2c-r4-2
GitHub: https://github.com/Whoisnicko/StopHumans/tree/menu-lab
