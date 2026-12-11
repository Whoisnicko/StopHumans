# WORLD.UI.1 — Main Menu & Design System
Fecha: 2026-12-10. Rama dev/visual-world.
## Cambios
Home-only stylesheet ui-world-home.css, logo y catedral existentes, layout asimétrico, jerarquía Campaign / Chambers · Training · Options / Your legacy, estados de foco y deshabilitado, tokens de color y movimiento, fallback, reduced motion. Conservados los 13 botones byte por byte y todas las demás vistas. No modificaciones de motor, economía, canvas ni guardado.
## Integración
Base actualizada desde main 054e47dca406da8dd3d068aebf245b6e1ac64a53; el bloque Home original coincide exactamente con la base WORLD.UI.0. Se conserva íntegro el resto de index.html de main y sus demás archivos. No se modifica main.
## Validación
Workflow .github/workflows/world-ui-preview.yml: test real Playwright a cinco resoluciones, navegación, almacenamiento aislado, evidencia PNG/JSON; deploy solo rama dev/visual-world y verificación byte a byte del HTML y CSS remotos. Resultados pendientes; no se afirma aprobación visual ni preview operativo.
## Enlaces
GitHub: https://github.com/Whoisnicko/StopHumans/tree/dev/visual-world
Preview objetivo (pendiente de verificar): https://dev-visual-world.stophumans.pages.dev/
Producción (no utilizar para pruebas): https://stophumans.pages.dev/
Drive: https://drive.google.com/drive/folders/1TxAeu0S7SySTQlCC9HuMsQhhYv6gJW0f

## Incidencia de validación
Las ejecuciones 48692571949 y 48692727423 detectaron overflow vertical desktop; el paso Cloudflare fue omitido. Corrección: altura de viewport explícita, logo y gaps compactados; logs de medición añadidos. Candidato corregido: 4576aa98818c6100f7215c6f64e869f637ff63a0. Ejecución: https://github.com/Whoisnicko/StopHumans/actions/runs/48692830900 (en progreso al registrar). Preview aún no verificado. No aprobar hasta pasar las pruebas y revisar capturas. Main continuó avanzando tras incorporar ocho commits; comparar de nuevo antes de fusionar.
