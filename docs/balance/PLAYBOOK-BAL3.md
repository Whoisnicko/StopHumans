# STOP HUMANS BAL.3 — Hero Rebalance playbook
Stable: https://stophumans.pages.dev/?v=8d23
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
Repository: https://github.com/Whoisnicko/StopHumans
## Reproduce offline
Checkout preview-infernal-engine. Node moderno sin dependencias externas. Ejecutar por separado:
- node tools/balance/run-hero-suite.cjs screening
- node tools/balance/run-hero-suite.cjs refinement
- node tools/balance/run-hero-suite.cjs holdout
- node tools/balance/run-hero-suite.cjs coverage
- node tools/balance/run-hero-suite.cjs progression
--write regenera JSON de etapa. 3700 filas en las cinco tandas registradas. Los exports de screening/refinement pueden incorporar campos adicionales al regenerar con suite definitiva. 271 checks en progression. Para comparar baseline, node tools/balance/run-suite.cjs --full (no --write salvo decisión explícita). Las cinco comparaciones exactas de salida BAL.2 original ya ejecutadas no constituyen regresión completa.
## Candidate API
Const {buildRunner}=require('./tools/balance/headless.cjs'), {createBalance}=require('./tools/balance/hero-candidate.cjs'); const read=p=>require('node:fs').readFileSync(p,'utf8'); const run=buildRunner(read,createBalance(read)); run({candidate:'E',seed:101,wave:1,hero:'warlord',policy:'optimized'}). candidate:null conserva baseline. level 1..20 y spellTier 1..3 son inputs experimentales, no alteran perfil. 
## Gate
Sin cambios runtime. E reduce daño temprano, mejora rol tanque con protección de línea. No aceptar E para producción: Warlord agresivo cae muy pronto; Blood/Juggernaut avanzado supera objetivo 40%; Summoner vs boss wave5 pierde eficacia, incluyendo mastery T3; HP tardía requiere evaluación. Tanda F no completada, no código activo. 
## Next
BAL.4 evaluación conjunta guardianes/enemigos/bosses/cartas/altar, cerrar pendientes de héroes y ejecutar semillas nuevas, comparar siempre baseline y E. Revisar victoria por boss breach; no modificar producción ni guardados sin fase de integración. Full campaign economy/Journey pendiente. No playtest requerido para esta fase offline.
