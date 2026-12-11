# Stop Humans! — BOSS.1
Estado: implementación experimental Crusader en Sandbox; no merge a main.
Base: 583c115e75d6d55278c5ceb067dfcb0067aabfe8.
- Archivo nuevo engine/boss-encounter-lab.js: configuración, estado, prioridad global de guardianes vivos y Warlord desplegado, asedio con cancelación por refuerzos, carga final tras 90 segundos de simulación.
- Shield Wall reduce 55% del daño frontal con origen conocido; ataques sin origen no se reducen. Shield Breaker, Consecrated Sweep, Last Stand a 30%, sin armadura y ataques más rápidos.
- Interrupción por control o 4.5% de HP máximo durante lanzamiento. Carga final ignora control y conserva vulnerabilidad al daño.
- HUD global dentro del campo, avisos 30/15/5 s, herramientas para probar fase y furia.
- Assets existentes; ilustraciones y sprites transformados originales reservados para BOSS.3. No afirmar que el arte final está hecho.
- Sandbox no otorga progreso. Otros jefes y campañas conservan comportamiento.
- Pruebas Node con VM y stubs; no sustituyen playtest de navegador.
- Pendiente verificar preview Cloudflare y balance Warlord/Summoner.
