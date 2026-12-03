# STOP HUMANS BAL.0 — Playbook
Baseline 9d64302f15be2e43f68896088dd987c50be46749. Auditoría no modifica gameplay ni guardados. Producción V8D.2.3: https://stophumans.pages.dev/?v=8d23
Preview V8D.3A.1: https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
GitHub: https://github.com/Whoisnicko/StopHumans
## Ejecutar auditoría
1. Checkout de la rama preview-infernal-engine. Ejecutar node tools/balance-audit-bal0.cjs con Node moderno.
2. Verificar 85 wave rows, 210 guardian rows, 21.760 composiciones, 100.000 spins sin hold, 259 checks. Revisar cambios en docs/balance/wave-matrix.csv, guardian-matrix.csv, catalog.json, baseline-metrics.json. Semilla 0xdec0326; no son combates. Ningún archivo engine/index modificado.
3. Revisar PROYECTO-BAL0.md para fórmulas, riesgos, Core y Journey.
## Próximas fases
BAL.1 funciones puras y config versionada; BAL.2 ejecución del motor real sin navegador/render, semillas y policies, registro por fuente y comparación A/B; BAL.3 héroes; BAL.4 unidades/bosses/cartas; BAL.5 economía, Hades exclusivo de rutas y Mystery; BAL.6 integración. Cada etapa se prueba y se publica en preview únicamente si corresponde.
## Pruebas futuras de aceptación
- Partida inicial Normal con ejército razonable: desafiante sin imposibilidad por RNG; Warlord no borra oleadas rutinariamente, Summoner tiene utilidad y daño, héroes no pierden relevancia en wave alta.
- A/B Normal/Veteran/Nightmare no escala héroe por dificultad; builds y mejoras significativas, ningún efecto de área supera presupuesto en targets masivos, evitar overkill y atribuir daño correctamente.
- Economía medible por wave/minuto y valor marginal; artefactos no obligatorios; Hades encuentro limitado; mystery con riesgo informado, sin reroll al recargar; acceso a conocimiento permanente protegido.
- Guardados, compras y recibos históricos preservados; sandbox y rankings separados. Probar jugabilidad real en navegador y sensaciones del jugador antes de promover a stable.
## Limitaciones
BAL.0 no mide win rates, supervivencia real, hold estratégico, economía de campaña completa ni gameplay. Las metas son hipótesis, se ajustan con BAL.2. Los 259 checks son de fórmulas y muestreo de composición/gacha, no 425 regresiones de gameplay reejecutadas en esta fase.
