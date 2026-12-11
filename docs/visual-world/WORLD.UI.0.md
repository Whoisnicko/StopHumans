# Stop Humans! Visual World — WORLD.UI.0
Fecha: 2026-12-10. Baseline main: c10adc1e0a94505c9e241883da96a6c08ddd9df8.
Estado: auditoría estática; sin cambios de runtime, sin playtest ni aprobación visual.
## Inventario confirmado en index.html
24 vistas front-view: homeView, campaignMapView, academyView, newGameView, treasuryView, codexView, heroChambersView, summonerChamberView, warlordChamberView, sanctumView, skillMasteryView, warlordArmoryView, guardianForgeView, emberExchangeView, deckBuilderView, creditsView, continueControlsView, settingsView, scoresView, sandboxLaunchView, heroSelectView, spellLoadoutView, talentView, confirmView.
Diálogos nativos: tutorialDemo, runePractice, unitBestiary, spellLoadoutDialog.
Otros: battlefield/lane, HUD, command dock/cards, Soul Gacha, sandbox panel, avisos de resonancia, pausa/resultados (inventario dinámico pendiente).
## Hallazgos estáticos
index.html: 217847 caracteres de texto, 1623 líneas, 25 bloques style, 999 apariciones de !important, 127 referencias script src. No implica por sí solo defectos en ejecución, pero indica riesgo de cascada, acoplamiento y regresiones. Home contiene Continue, New Game, dos Labs, Hero Chambers, Academy, Settings, Credits, Eternal Sanctum, Codex, Treasury, Leaderboard y wallet. Jerarquía y distribución requieren captura real. BACKLOG-MAIN-MENU-CAMPAIGN-ART.md registra trabajo previo en Dark Gate, mapa y medallas; conservar arte aprobado y no presentar imágenes conceptuales como capturas.
## Arquitectura propuesta
Mantener DOM/IDs/data attributes, handlers y estado existente. CSS externo acotado a #front y componentes por fases; tokens de color, espaciado, tipografía, foco, tamaños, estados y movimiento. Evitar añadir !important sin justificación. No migración de framework ni modificación de engine/game.js o economía/combat/save. Separar navegación de presentación. Retirar reglas antiguas solo con pruebas de equivalencia. Motion: 120–180ms respuesta, 180–260ms transición; transform/opacity, reduced-motion, sin bloquear input. Fallbacks de imágenes y fuentes.
## Roadmap
WORLD.UI.0 — rama, inventario y auditoría estática (hecho); baseline visual y pruebas de navegador pendientes para UI.1.
WORLD.UI.1 — baseline capturas reales y design tokens; Main Menu/Home; preservar todos accesos, priorizar Continue/New Game, Labs y modo test.
WORLD.UI.2 — New Game, mapa/campaña, selección héroe, controles, talentos/loadout y confirmación.
WORLD.UI.3 — Hero Chambers, Grimoire, Warlord, cuatro slots, drag/drop, Mastery/Armory.
WORLD.UI.4 — Sanctum, Treasury, Codex, Forge, Exchange, Deck Builder.
WORLD.UI.5 — Academy, Sandbox, Labs, Settings, Credits, Leaderboard y diálogos.
WORLD.UI.6 — HUD de ambos héroes, cartas, gacha, pausa, resultados, recompensas y avisos; no alterar dimensiones/coords del canvas sin acuerdo Game Dev.
WORLD.UI.7 — coherencia, responsive, accesibilidad, motion, auditoría de regresiones y Beta RC.
## Criterios
Desktop 1366x768, 1920x1080, 2560x1440; móvil landscape/portrait como evaluación, no promesa de soporte. Sin clipping ni scroll accidental; foco, teclado, hover/touch, back, estados disabled/locked; legibilidad; mantener arte, save, cuatro slots y modo test temporal. Comparar capturas reales, ejecutar Playwright, verificar commit de preview y pedir aprobación por fase.
