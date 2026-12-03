# STOP HUMANS — BAL.4 Playbook
Repo https://github.com/Whoisnicko/StopHumans
Producción https://stophumans.pages.dev/
Preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
## Reproducir
Desde preview-infernal-engine, Node moderno:
- node tools/balance/run-integrated-suite.cjs screening
- node tools/balance/run-integrated-suite.cjs advanced
- node tools/balance/run-integrated-suite.cjs coverage
- node tools/balance/run-integrated-suite.cjs holdout
- node tools/balance/run-integrated-suite.cjs checks
- node tools/balance/run-survival-probe.cjs
--write en run-integrated-suite regenera bal4-{stage}.json. 2040 registros principales, 612 checks; probe adicional J/K 80 filas y diagnósticos. Los resultados históricos no se reescribieron tras agregar cleanup y diagnóstico extra. Salida run-survival-probe imprime rows, diag y siege; no escribe save. 
## API
const {buildRunner}=require('./tools/balance/headless.cjs'); const {createIntegrated}=require('./tools/balance/integrated-candidate.cjs'); const read=p=>require('node:fs').readFileSync(p,'utf8'); const run=buildRunner(read,createIntegrated(read)); run({candidate:'J',seed:801,wave:5,hero:'sorcerer',policy:'optimized'}). E y null mantienen reglas anteriores, J provisional, I/K alternativos. cleanup:true sólo explícito, habilita persecución de último enemigo común sin cola, no cambia resultados legacy. training 0–3/pile1–2 son fixture (no K/L). cards[] lista de hasta3 cartas combate. 
## Aceptación
Conservación HP 1e-4, unknown<=1e-5, cast violation<=1e-7; originales pareadas; boss kill obligatorio wave5/10 en J; distinguir siege, breach, pristine, clean y timeout. No usar cobertura de una semilla como estimación de win rate. No ejecutar sobre saves reales. No activar valores ni publicar producción. 
## Próximo paso
BAL.5: economía de campaña con tiradas, hold/merge, capacidad, entrenamiento, gasto/ingreso y decisiones de ruta; Hades encuentro limitado y artefactos; calibrar costo marginal de Souls/Embers. BAL.6: campañas completas, comparación E/J y refinamientos, condiciones de victoria, carryover de altar y progresión, guardianes y habilidades utilitarias, browser parity y compatibilidad. Usuario evalúa diversión en una futura versión jugable. 
